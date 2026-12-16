const { withDangerousMod, withXcodeProject, IOSConfig } = require('expo/config-plugins')
const fs = require('node:fs'),
  path = require('node:path')
module.exports = (config) => {
  withDangerousMod(config, [
    'android',
    async (c) => {
      const dir = path.join(c.modRequest.platformProjectRoot, 'app/src/main/assets')
      fs.mkdirSync(dir, { recursive: true })
      fs.copyFileSync(path.join(__dirname, 'public/pose.task'), dir + '/pose.task')
      return c
    },
  ])
  return withXcodeProject(config, (c) => {
    const project = c.modResults,
      groupName = 'Resources'
    IOSConfig.XcodeUtils.ensureGroupRecursively(project, groupName)
    IOSConfig.XcodeUtils.addResourceFileToGroup({
      filepath: '../public/pose.task',
      groupName,
      project,
      isBuildFile: true,
    })
    return c
  })
}
