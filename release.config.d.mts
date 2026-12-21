export type PluginEntry = string | [string, Record<string, unknown>];

declare const config: {
  trains: Record<string, { paths: string[]; tagFormat: string; changelog: string }>;
  train: string;
  ecosystems: string[];
  tagFormat: string;
  branches: (string | { name: string; prerelease: boolean | string })[];
  parserOpts: { breakingHeaderPattern: string };
  plugins: PluginEntry[];
};
export default config;
