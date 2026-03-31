module.exports = {
  hooks: {
    readPackage(pkg) {
      if (pkg.dependencies?.["@types/react"]) {
        pkg.dependencies["@types/react"] = "18.2.0";
      }
      return pkg;
    }
  }
};