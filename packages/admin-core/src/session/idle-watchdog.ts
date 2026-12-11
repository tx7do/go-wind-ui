/**
 * 会话空闲看门狗（框架无关）。
 *
 * 用途：等保「登录连接超时自动退出」的前端半边——用户无操作达到阈值后
 * 回调宿主执行锁屏 / 登出 / 吊销会话。三端共用本实现，宿主只负责接线。
 *
 * 三条纪律（接线方必须遵守）：
 * 1. 只有**用户操作**调用 `touch()`：SSE 心跳、定时刷新令牌、轮询都不得续期，
 *    否则后台标签页会永久「在线」；
 * 2. 前端计时器只是体验层：浏览器后台标签页的定时器会被节流，且接口可被绕过。
 *    真正的闸门在服务端（会话 last_seen + 拒绝刷新），本类不替代它；
 * 3. 跨标签页靠 storage 事件同步活动时间戳：任一标签有操作，其余标签一并续期。
 *
 * 多标签页一致性的做法是「取最新活动时间戳」而不是广播登出哨兵：各标签独立
 * 判定，阈值相同则结果收敛；避免出现某个标签被节流后收不到哨兵而漏登出。
 */

/** 看门狗依赖的最小存储接口（默认 localStorage，可注入以便测试或禁用）。 */
export interface IdleStorage {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

export interface IdleWatchdogOptions {
  /** 空闲阈值（毫秒）；<= 0 表示关闭（start 直接 no-op）。 */
  timeoutMs: number;
  /** 达到阈值时回调（只触发一次，直到下一次 touch/notifyActivity）。 */
  onIdle: () => void;
  /** 计入「用户活动」的事件名；默认见 DEFAULT_ACTIVITY_EVENTS。 */
  events?: readonly string[];
  /** 活动时间戳落 storage 的节流间隔（毫秒），默认 1000。 */
  throttleMs?: number;
  /** 跨标签页同步用的 storage 键，默认 `gowind:idle:last-activity`。 */
  storageKey?: string;
  /** 事件监听目标，默认 window（无 window 时退化为仅靠 notifyActivity）。 */
  target?: EventTarget | null;
  /** 存储实现，默认 localStorage；传 null 关闭跨标签页同步。 */
  storage?: IdleStorage | null;
  /** 判定轮询间隔（毫秒），默认按阈值取 1/4 并钳制在 1s–30s。 */
  checkIntervalMs?: number;
  /** 时钟，默认 Date.now（测试注入）。 */
  now?: () => number;
}

/** 默认计入活动的事件：覆盖鼠标、键盘、滚轮、触摸与指针。 */
export const DEFAULT_ACTIVITY_EVENTS: readonly string[] = [
  'mousemove',
  'mousedown',
  'keydown',
  'wheel',
  'touchstart',
  'pointerdown',
];

const DEFAULT_STORAGE_KEY = 'gowind:idle:last-activity';

function resolveDefaultStorage(): IdleStorage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    // 隐私模式 / 沙箱环境下访问 localStorage 可能抛错
    return null;
  }
}

function parseTimestamp(raw: string | null): number | null {
  if (!raw) return null;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export class IdleWatchdog {
  private readonly timeoutMs: number;
  private readonly onIdle: () => void;
  private readonly events: readonly string[];
  private readonly throttleMs: number;
  private readonly storageKey: string;
  private readonly target: EventTarget | null;
  private readonly storage: IdleStorage | null;
  private readonly checkIntervalMs: number;
  private readonly now: () => number;

  private running = false;
  private idleFired = false;
  private lastActivity = 0;
  private lastPersist = 0;
  private timer: ReturnType<typeof setInterval> | null = null;

  private readonly handleActivity = () => this.touch();
  private readonly handleStorage = (event: Event) => {
    const ev = event as StorageEvent;
    if (ev.key !== this.storageKey) return;
    const ts = parseTimestamp(ev.newValue);
    if (ts !== null) this.notifyActivity(ts);
  };

  constructor(options: IdleWatchdogOptions) {
    this.timeoutMs = options.timeoutMs;
    this.onIdle = options.onIdle;
    this.events = options.events ?? DEFAULT_ACTIVITY_EVENTS;
    this.throttleMs = options.throttleMs ?? 1_000;
    this.storageKey = options.storageKey ?? DEFAULT_STORAGE_KEY;
    this.target =
      options.target !== undefined
        ? options.target
        : typeof window === 'undefined'
          ? null
          : window;
    this.storage =
      options.storage !== undefined ? options.storage : resolveDefaultStorage();
    this.checkIntervalMs =
      options.checkIntervalMs ??
      Math.min(30_000, Math.max(1_000, Math.floor(this.timeoutMs / 4)));
    this.now = options.now ?? Date.now;
  }

  /** 启动监听与判定。幂等；timeoutMs <= 0 时直接返回。 */
  start(): void {
    if (this.running || this.timeoutMs <= 0) return;
    this.running = true;
    this.idleFired = false;

    // 冷启动若读到过期时间戳（昨天的活动），不能让它立刻判空闲——视为本次启动即活跃。
    const persisted = this.readPersisted();
    const current = this.now();
    this.lastActivity =
      persisted !== null && current - persisted < this.timeoutMs
        ? persisted
        : current;
    this.persist(this.lastActivity, true);

    if (this.target) {
      for (const name of this.events) {
        this.target.addEventListener(name, this.handleActivity, { passive: true });
      }
    }
    if (typeof window !== 'undefined' && this.storage) {
      window.addEventListener('storage', this.handleStorage);
    }
    this.timer = setInterval(() => this.evaluate(), this.checkIntervalMs);
  }

  /** 停止监听与判定（登出 / 卸载时调用）。 */
  stop(): void {
    if (!this.running) return;
    this.running = false;
    if (this.target) {
      for (const name of this.events) {
        this.target.removeEventListener(name, this.handleActivity);
      }
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', this.handleStorage);
    }
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  /**
   * 记录一次**用户活动**并续期。
   * 只应由用户操作路径调用；心跳 / 令牌刷新不算活动。
   */
  touch(): void {
    if (!this.running) return;
    this.notifyActivity(this.now());
  }

  /**
   * 记录一次外部活动（跨标签页同步用）：取与本地较新的时间戳续期。
   * 时间戳不新于本地时忽略，避免旧事件把空闲判定推迟。
   */
  notifyActivity(timestamp: number): void {
    if (!this.running) return;
    if (!Number.isFinite(timestamp) || timestamp <= this.lastActivity) return;
    this.lastActivity = timestamp;
    this.idleFired = false;
    this.persist(timestamp, false);
  }

  /** 当前是否已判定为空闲（未启动恒为 false）。 */
  isIdle(): boolean {
    if (!this.running) return false;
    return this.now() - this.lastActivity >= this.timeoutMs;
  }

  /** 距阈值还剩多少毫秒（用于倒计时提示）。 */
  remainingMs(): number {
    if (!this.running) return Math.max(0, this.timeoutMs);
    return Math.max(0, this.timeoutMs - (this.now() - this.lastActivity));
  }

  private evaluate(): void {
    if (!this.running || this.idleFired) return;

    // 其他标签页可能刚有操作：先取最新时间戳再判定。
    const persisted = this.readPersisted();
    if (persisted !== null && persisted > this.lastActivity) {
      this.lastActivity = persisted;
      this.idleFired = false;
      return;
    }

    if (this.now() - this.lastActivity >= this.timeoutMs) {
      this.idleFired = true;
      this.onIdle();
    }
  }

  private readPersisted(): number | null {
    if (!this.storage) return null;
    try {
      return parseTimestamp(this.storage.getItem(this.storageKey));
    } catch {
      return null;
    }
  }

  private persist(timestamp: number, force: boolean): void {
    if (!this.storage) return;
    if (!force && timestamp - this.lastPersist < this.throttleMs) return;
    try {
      this.storage.setItem(this.storageKey, String(timestamp));
      this.lastPersist = timestamp;
    } catch {
      // 存储写失败（配额 / 隐私模式）只影响跨标签页同步，不影响本标签页判定
    }
  }
}
