const { defineConfig } = require('@vue/cli-service')
const { VuetifyPlugin } = require('webpack-plugin-vuetify')

module.exports = defineConfig({
  transpileDependencies: ['vuetify'],
  pages: {
    index: {
      entry: 'src/main.js',
      title: 'Cocktail App',
    },
  },
  configureWebpack: {
    plugins: [new VuetifyPlugin()],
  },
})
