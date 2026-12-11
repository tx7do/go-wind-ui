import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  IdleWatchdog,
  type IdleStorage,
} from '../session/idle-watchdog';

/** 内存版 storage：跨标签页用例里两个看门狗共用同一份即可模拟同一浏览器的 localStorage。 */
function memStorage(): IdleStorage & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (k) => (map.has(k) ? (map.get(k) as string) : null),
    setItem: (k, v) => {
      map.set(k, v);
    },
  };
}

describe('session/idle-watchdog', () => {
  let clock = 1_000_000;
  const now = () => clock;
  const advance = (ms: number) => {
    clock += ms;
    vi.advanceTimersByTime(ms);
  };

  beforeEach(() => {
    clock = 1_000_000;
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('未到阈值不触发，到阈值只触发一次（不重复）', () => {
    const onIdle = vi.fn();
    const wd = new IdleWatchdog({
      timeoutMs: 60_000,
      onIdle,
      target: null,
      storage: null,
      checkIntervalMs: 1_000,
      now,
    });
    wd.start();

    advance(59_000);
    expect(onIdle).not.toHaveBeenCalled();

    advance(2_000);
    expect(onIdle).toHaveBeenCalledTimes(1);

    advance(60_000);
    expect(onIdle).toHaveBeenCalledTimes(1);

    wd.stop();
  });

  it('touch 续期，重新计时', () => {
    const onIdle = vi.fn();
    const wd = new IdleWatchdog({
      timeoutMs: 30_000,
      onIdle,
      target: null,
      storage: null,
      checkIntervalMs: 1_000,
      now,
    });
    wd.start();

    advance(20_000);
    wd.touch();
    advance(20_000);
    expect(onIdle).not.toHaveBeenCalled();

    advance(10_000);
    expect(onIdle).toHaveBeenCalledTimes(1);

    wd.stop();
  });

  it('默认活动事件经注入的 EventTarget 触发续期', () => {
    const onIdle = vi.fn();
    const target = new EventTarget();
    const wd = new IdleWatchdog({
      timeoutMs: 30_000,
      onIdle,
      target,
      storage: null,
      checkIntervalMs: 1_000,
      now,
    });
    wd.start();

    advance(25_000);
    target.dispatchEvent(new Event('mousemove'));
    advance(10_000);
    expect(onIdle).not.toHaveBeenCalled();

    advance(20_000);
    expect(onIdle).toHaveBeenCalledTimes(1);

    wd.stop();
  });

  it('notifyActivity 接受更新的外部时间戳，忽略早于本地上次活动的时间戳', () => {
    const onIdle = vi.fn();
    const wd = new IdleWatchdog({
      timeoutMs: 30_000,
      onIdle,
      target: null,
      storage: null,
      checkIntervalMs: 1_000,
      now,
    });
    wd.start();

    advance(20_000);
    wd.touch(); // lastActivity = t0+20s
    wd.notifyActivity(clock - 30_000); // 早于上次活动：忽略
    advance(30_000); // t0+50s：距上次活动正好 30s
    expect(onIdle).toHaveBeenCalledTimes(1);

    // 重新开始一轮，验证更新的（未来）时间戳生效
    wd.stop();
    onIdle.mockClear();
    wd.start();
    advance(10_000);
    wd.notifyActivity(clock + 20_000); // 来自其他标签页的新活动
    advance(30_000);
    expect(onIdle).not.toHaveBeenCalled();

    wd.stop();
  });

  it('跨标签页：判定前读取到更新的持久化时间戳就续期', () => {
    const storage = memStorage();
    const onIdle = vi.fn();
    const wd = new IdleWatchdog({
      timeoutMs: 60_000,
      onIdle,
      target: null,
      storage,
      checkIntervalMs: 1_000,
      now,
    });
    wd.start();

    // 另一个标签页 10 秒后还有操作，写入更新的时间戳
    advance(10_000);
    storage.setItem('gowind:idle:last-activity', String(clock));

    // 本标签页继续「无操作」：读到更新的时间戳后应续期
    advance(50_000);
    expect(onIdle).not.toHaveBeenCalled();

    advance(20_000);
    expect(onIdle).toHaveBeenCalledTimes(1);

    wd.stop();
  });

  it('stop 后不再触发，事件也不再续期', () => {
    const onIdle = vi.fn();
    const target = new EventTarget();
    const wd = new IdleWatchdog({
      timeoutMs: 30_000,
      onIdle,
      target,
      storage: null,
      checkIntervalMs: 1_000,
      now,
    });
    wd.start();
    wd.stop();

    target.dispatchEvent(new Event('keydown'));
    advance(120_000);
    expect(onIdle).not.toHaveBeenCalled();
  });

  it('timeoutMs <= 0 视为关闭：start 不生效', () => {
    const onIdle = vi.fn();
    const wd = new IdleWatchdog({
      timeoutMs: 0,
      onIdle,
      target: null,
      storage: null,
      now,
    });
    wd.start();

    advance(600_000);
    expect(onIdle).not.toHaveBeenCalled();
    expect(wd.isIdle()).toBe(false);
  });

  it('冷启动读到过期时间戳不会立刻判空闲', () => {
    const storage = memStorage();
    // 上次会话留下的时间戳：早于阈值窗口
    storage.setItem('gowind:idle:last-activity', String(clock - 24 * 3600_000));

    const onIdle = vi.fn();
    const wd = new IdleWatchdog({
      timeoutMs: 60_000,
      onIdle,
      target: null,
      storage,
      checkIntervalMs: 1_000,
      now,
    });
    wd.start();

    advance(1_000);
    expect(onIdle).not.toHaveBeenCalled();

    advance(60_000);
    expect(onIdle).toHaveBeenCalledTimes(1);

    wd.stop();
  });

  it('remainingMs 随空闲推进递减并在阈值处归零', () => {
    const wd = new IdleWatchdog({
      timeoutMs: 10_000,
      onIdle: () => {},
      target: null,
      storage: null,
      checkIntervalMs: 1_000,
      now,
    });
    wd.start();

    expect(wd.remainingMs()).toBe(10_000);
    advance(4_000);
    expect(wd.remainingMs()).toBe(6_000);
    advance(6_000);
    expect(wd.remainingMs()).toBe(0);

    wd.stop();
  });
});
