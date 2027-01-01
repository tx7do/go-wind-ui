const modules = import.meta.glob<{ default: Record<string, unknown> }>('./*.json', {
  eager: true,
});

const zhTW: Record<string, Record<string, unknown>> = {};
for (const [path, mod] of Object.entries(modules)) {
  const ns = path.replace('./', '').replace(/\.json$/, '');
  zhTW[ns] = mod.default;
}

export default zhTW;
