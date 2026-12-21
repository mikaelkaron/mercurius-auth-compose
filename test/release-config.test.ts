import { analyzeCommits } from '@semantic-release/commit-analyzer'
import { describe, expect, it } from 'vitest'
import config from '../release.config.mjs'

/** The release type the config's analyzer reads of one commit message, as the root options reach it. */
function releaseOf(message: string): Promise<string | null> {
  return analyzeCommits(
    { parserOpts: config.parserOpts },
    {
      cwd: process.cwd(),
      commits: [{ hash: 'a'.repeat(40), message }],
      logger: { log() {} }
    }
  )
}

describe('release config', () => {
  it('releases from main plus the prerelease branches', () => {
    const names = config.branches.map((b) => (typeof b === 'string' ? b : b.name))
    expect(names).toEqual(expect.arrayContaining(['main', 'pre', 'alpha', 'beta', 'rc']))
  })

  it('tags as v${version}, the tags of the repo so far', () => {
    expect(config.tagFormat).toBe('v${version}')
  })

  it('holds the whole repo in one train, of its own changelog', () => {
    expect(config.trains[config.train]).toEqual({
      paths: ['.'],
      tagFormat: 'v${version}',
      changelog: 'CHANGELOG.md'
    })
  })

  it('wraps what reads the commits, and publishes the package with the npm ecosystem', () => {
    const names = config.plugins.map((e) => (typeof e === 'string' ? e : e[0]))
    expect(names).toContain('@wtf/semantic-release-npm')
    expect(config.ecosystems).toEqual(['@wtf/semantic-release-npm/ecosystem'])
    const wrapped = config.plugins.flatMap((e) =>
      typeof e !== 'string' && e[0] === '@wtf/semantic-release-trains' ? [e[1].wrap] : []
    )
    expect(wrapped).toEqual(
      expect.arrayContaining([
        '@semantic-release/commit-analyzer',
        '@semantic-release/release-notes-generator',
        '@semantic-release/changelog',
        '@semantic-release/github'
      ])
    )
  })
})

describe('release types', () => {
  it('reads fix as a patch and feat as a minor', async () => {
    expect(await releaseOf('fix: a patch')).toBe('patch')
    expect(await releaseOf('feat: a minor')).toBe('minor')
  })

  it('reads a breaking-change footer as a major', async () => {
    expect(await releaseOf('fix: a major\n\nBREAKING CHANGE: it is')).toBe('major')
  })

  it('reads type!: as a major', async () => {
    expect(await releaseOf('feat!: a major')).toBe('major')
    expect(await releaseOf('fix(types)!: a major')).toBe('major')
  })

  it('releases nothing of build, ci, docs and test', async () => {
    for (const type of ['build', 'ci', 'docs', 'test', 'chore']) {
      expect(await releaseOf(`${type}: nothing`)).toBeNull()
    }
  })
})
