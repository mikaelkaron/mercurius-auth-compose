import { BRANCHES, BREAKING, trainTagFormat } from "@wtf/semantic-release-trains/config";

// One train holds the whole repo. It keeps the repo's tags, `v<version>`, and its
// changelog, CHANGELOG.md.
const train = "mercurius-auth-compose";
const trains = {
  [train]: { paths: ["."], tagFormat: "v${version}", changelog: "CHANGELOG.md" },
};

export default {
  trains,
  train,
  ecosystems: ["@wtf/semantic-release-npm/ecosystem"],
  tagFormat: trainTagFormat(trains, train),
  branches: BRANCHES,
  // Reads `type!:` as a breaking change, with the default angular preset. Give a breaking
  // commit a footer of its own as well.
  ...BREAKING,
  plugins: [
    ["@wtf/semantic-release-trains", { wrap: "@semantic-release/commit-analyzer" }],
    ["@wtf/semantic-release-trains", { wrap: "@semantic-release/release-notes-generator" }],
    ["@wtf/semantic-release-trains", { wrap: "@semantic-release/changelog" }],
    // Packs dist and smoke-tests the tarball in `prepare`, before the tag; publishes in
    // `publish`. The version is the tag's: no file of the repo holds it.
    ["@wtf/semantic-release-npm", { smoke: true }],
    [
      "@wtf/semantic-release-trains",
      {
        wrap: [
          "@semantic-release/git",
          {
            message:
              "chore(release): ${nextRelease.version}\n\n${nextRelease.notes}\n\n[skip ci]",
          },
        ],
      },
    ],
    // The GitHub release of the tag; its notes name the package published.
    ["@wtf/semantic-release-trains", { wrap: "@semantic-release/github" }],
  ],
};
