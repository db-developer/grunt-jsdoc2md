# API Index

## Modules

* [grunt-jsdoc2md](api/index.md#module_grunt-jsdoc2md)
    * [.registerMultiTask(grunt)](api/index.md#module_grunt-jsdoc2md.registerMultiTask)
* [grunt-jsdoc2md/constants](api/constants.md#module_grunt-jsdoc2md/constants)
    * [.TASKNAME](api/constants.md#module_grunt-jsdoc2md/constants.TASKNAME) : <code>string</code>
    * [.TASKDESCRIPTION](api/constants.md#module_grunt-jsdoc2md/constants.TASKDESCRIPTION) : <code>string</code>
* [grunt-jsdoc2md/log](api/log.md#module_grunt-jsdoc2md/log)
    * [.log(grunt, level, phase, action, message, [context])](api/log.md#module_grunt-jsdoc2md/log.log)
* [grunt-jsdoc2md/options](api/options/index.md#module_grunt-jsdoc2md/options)
    * [.get(task)](api/options/index.md#module_grunt-jsdoc2md/options.get) ⇒ <code>Object</code>
* [grunt-jsdoc2md/options/jsdoc2md](api/options/jsdoc2md.md#module_grunt-jsdoc2md/options/jsdoc2md)
    * [.getIndexOptions([options])](api/options/jsdoc2md.md#module_grunt-jsdoc2md/options/jsdoc2md.getIndexOptions) ⇒ <code>Object</code> \| <code>boolean</code>
    * [.getPlugins(options)](api/options/jsdoc2md.md#module_grunt-jsdoc2md/options/jsdoc2md.getPlugins) ⇒ <code>Array.&lt;string&gt;</code>
    * [.getMarkdownlint([value])](api/options/jsdoc2md.md#module_grunt-jsdoc2md/options/jsdoc2md.getMarkdownlint) ⇒ <code>boolean</code>
    * [.getOptions(task)](api/options/jsdoc2md.md#module_grunt-jsdoc2md/options/jsdoc2md.getOptions) ⇒ <code>Object</code>
* [grunt-jsdoc2md/tasks](api/tasks/index.md#module_grunt-jsdoc2md/tasks)
    * [.registerMultiTask(grunt)](api/tasks/index.md#module_grunt-jsdoc2md/tasks.registerMultiTask)
* [grunt-jsdoc2md/tasks/jsdoc2md](api/tasks/jsdoc2md.md#module_grunt-jsdoc2md/tasks/jsdoc2md)
    * [.normalizeLineEndings(output)](api/tasks/jsdoc2md.md#module_grunt-jsdoc2md/tasks/jsdoc2md.normalizeLineEndings) ⇒ <code>string</code>
    * [.appendMarkdownlintDirective(options, output)](api/tasks/jsdoc2md.md#module_grunt-jsdoc2md/tasks/jsdoc2md.appendMarkdownlintDirective) ⇒ <code>string</code>
    * [.jsdoc2mdOptions(options)](api/tasks/jsdoc2md.md#module_grunt-jsdoc2md/tasks/jsdoc2md.jsdoc2mdOptions) ⇒ <code>Object</code>
    * [.encodePath(path)](api/tasks/jsdoc2md.md#module_grunt-jsdoc2md/tasks/jsdoc2md.encodePath) ⇒ <code>string</code>
    * [.render(grunt, task, options, fileset)](api/tasks/jsdoc2md.md#module_grunt-jsdoc2md/tasks/jsdoc2md.render) ⇒ <code>Promise.&lt;void&gt;</code>
    * [.renderTree(grunt, task, options, destination, tree, treepath)](api/tasks/jsdoc2md.md#module_grunt-jsdoc2md/tasks/jsdoc2md.renderTree) ⇒ <code>Promise.&lt;void&gt;</code>
    * [.flattenTree(grunt, task, tree, datapromise)](api/tasks/jsdoc2md.md#module_grunt-jsdoc2md/tasks/jsdoc2md.flattenTree) ⇒ <code>Promise.&lt;Array.&lt;Object&gt;&gt;</code>
    * [.renderApiIndex(grunt, task, file, options, dsttree)](api/tasks/jsdoc2md.md#module_grunt-jsdoc2md/tasks/jsdoc2md.renderApiIndex) ⇒ <code>Promise.&lt;void&gt;</code>
    * [.anchorName(element)](api/tasks/jsdoc2md.md#module_grunt-jsdoc2md/tasks/jsdoc2md.anchorName) ⇒ <code>string</code>
    * [.linkTargets(trees, [options])](api/tasks/jsdoc2md.md#module_grunt-jsdoc2md/tasks/jsdoc2md.linkTargets) ⇒ <code>Map.&lt;string, {file: string, anchor: string, name: string}&gt;</code>
    * [.resolveLinks(output, file, targets)](api/tasks/jsdoc2md.md#module_grunt-jsdoc2md/tasks/jsdoc2md.resolveLinks) ⇒ <code>string</code>
    * [.linkTrees(grunt, trees, [options])](api/tasks/jsdoc2md.md#module_grunt-jsdoc2md/tasks/jsdoc2md.linkTrees) ⇒ <code>Promise.&lt;void&gt;</code>
    * [.srcMissing(grunt, file)](api/tasks/jsdoc2md.md#module_grunt-jsdoc2md/tasks/jsdoc2md.srcMissing) ⇒ <code>Boolean</code>
    * [.tree(sources, [base])](api/tasks/jsdoc2md.md#module_grunt-jsdoc2md/tasks/jsdoc2md.tree) ⇒ <code>Object</code>
    * [.relativeSource(src, base)](api/tasks/jsdoc2md.md#module_grunt-jsdoc2md/tasks/jsdoc2md.relativeSource) ⇒ <code>Array.&lt;string&gt;</code>
    * [.namePages(tree)](api/tasks/jsdoc2md.md#module_grunt-jsdoc2md/tasks/jsdoc2md.namePages)
    * [.unwrapLinearRoot(dsttree)](api/tasks/jsdoc2md.md#module_grunt-jsdoc2md/tasks/jsdoc2md.unwrapLinearRoot) ⇒ <code>Object</code>
    * [.filesToDirectory(grunt, task, file, options, [trees])](api/tasks/jsdoc2md.md#module_grunt-jsdoc2md/tasks/jsdoc2md.filesToDirectory) ⇒ <code>Promise.&lt;(boolean\|void)&gt;</code>
    * [.filesToFile(grunt, task, file, options)](api/tasks/jsdoc2md.md#module_grunt-jsdoc2md/tasks/jsdoc2md.filesToFile) ⇒ <code>Promise.&lt;(boolean\|void)&gt;</code>
    * [.get(grunt, task, file, options, [trees])](api/tasks/jsdoc2md.md#module_grunt-jsdoc2md/tasks/jsdoc2md.get) ⇒ <code>Promise.&lt;(boolean\|void)&gt;</code>
    * [.listPages(tree, destination)](api/tasks/jsdoc2md.md#module_grunt-jsdoc2md/tasks/jsdoc2md.listPages) ⇒ <code>Array.&lt;{src: string, file: string}&gt;</code>
    * [.dropPages(tree, destination, [trees])](api/tasks/jsdoc2md.md#module_grunt-jsdoc2md/tasks/jsdoc2md.dropPages)
    * [.checkOutputs(grunt, files, options)](api/tasks/jsdoc2md.md#module_grunt-jsdoc2md/tasks/jsdoc2md.checkOutputs)
    * [.runTask(grunt, task)](api/tasks/jsdoc2md.md#module_grunt-jsdoc2md/tasks/jsdoc2md.runTask) ⇒ <code>Promise.&lt;Array.&lt;(boolean\|undefined)&gt;&gt;</code>
    * [.createTaskFunction(grunt, [run])](api/tasks/jsdoc2md.md#module_grunt-jsdoc2md/tasks/jsdoc2md.createTaskFunction) ⇒ <code>function</code>
    * [.registerMultiTask(grunt)](api/tasks/jsdoc2md.md#module_grunt-jsdoc2md/tasks/jsdoc2md.registerMultiTask)

<!-- markdownlint-disable-file -->
