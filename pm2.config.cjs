module.exports = {
    apps: [
      {
        name: "vanii-web",
        script: "./dist/index.js",
        instances: "max",
        exec_mode: "cluster",
        watch: false,
      }
    ]
  };
  