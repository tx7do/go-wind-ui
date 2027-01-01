import type { BuiltinLocale, SupportedLanguagesType } from '../../../locales/typing';

export type Locale = SupportedLanguagesType;

export const messages: Record<BuiltinLocale, Record<string, string>> &
  Partial<Record<string, Record<string, string>>> = {
  'en-US': {
    cancel: 'Cancel',
    collapse: 'Collapse',
    confirm: 'Confirm',
    expand: 'Expand',
    reset: 'Reset',
    submit: 'Submit',
  },
  'zh-CN': {
    cancel: '取消',
    collapse: '收起',
    confirm: '确认',
    expand: '展开',
    reset: '重置',
    submit: '提交',
  },
  'zh-TW': {
    cancel: '取消',
    collapse: '收合',
    confirm: '確認',
    expand: '展開',
    reset: '重設',
    submit: '提交',
  },
  'ja-JP': {
    cancel: 'キャンセル',
    collapse: '折りたたむ',
    confirm: '確認',
    expand: '展開',
    reset: 'リセット',
    submit: '送信',
  },
  'ko-KR': {
    cancel: '취소',
    collapse: '접기',
    confirm: '확인',
    expand: '펼치기',
    reset: '초기화',
    submit: '제출',
  },
  'es-ES': {
    cancel: 'Cancelar',
    collapse: 'Contraer',
    confirm: 'Confirmar',
    expand: 'Expandir',
    reset: 'Restablecer',
    submit: 'Enviar',
  },
  'fr-FR': {
    cancel: 'Annuler',
    collapse: 'Réduire',
    confirm: 'Confirmer',
    expand: 'Développer',
    reset: 'Réinitialiser',
    submit: 'Envoyer',
  },
};

// 未知语言回退简体中文（此前直接返回 undefined 会在调用处抛 TypeError）
export const getMessages = (locale: Locale) =>
  messages[locale] ?? messages['zh-CN'];
