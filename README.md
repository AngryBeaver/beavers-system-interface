# Beaver's System Interface
![Foundry Core Compatible Version](https://img.shields.io/endpoint?url=https%3A%2F%2Ffoundryshields.com%2Fversion%3Fstyle%3Dflat%26url%3Dhttps%3A%2F%2Fgithub.com%2FAngryBeaver%2Fbeavers-system-interface%2Freleases%2Flatest%2Fdownload%2Fmodule.json)
![Foundry System](https://img.shields.io/endpoint?url=https%3A%2F%2Ffoundryshields.com%2Fsystem%3FnameType%3Draw%26showVersion%3D1%26style%3Dflat%26url%3Dhttps%3A%2F%2Fraw.githubusercontent.com%2FAngryBeaver%2Fbeavers-system-interface%2Fmain%2Fmodule.json)
![Download Count](https://img.shields.io/github/downloads/AngryBeaver/beavers-system-interface/total?color=bright-green)
[![npm version](https://badge.fury.io/js/beavers-system-interface.svg)](https://badge.fury.io/js/beavers-system-interface?color=blue)

This module is for developers only. It helps to write system agnostic foundry vtt modules.

Beaver's System Interface is an interface for often used system dependent functionalities.
When you write your module you just call the methods of this interface instead of writing system dependend code.
It should speed up your development as well as gives your module the ability to work instantly for multiple Systems.

![img.png](https://github.com/AngryBeaver/beavers-system-interface/blob/main/pictures/img.png)

Beavers System Interface: Is an interface with some default implementations for common system dependent functionalities.

BSA-X: Beavers System Adapter for System x is an implementation of Beavers System Interface for System X.

The intention is that BSA-X implementations are kept small and simple, while complex algorithm are implemented within
BSI.

[Supported systems](https://github.com/AngryBeaver/beavers-system-interface/wiki/BSA-x-links) 

**Built-in BSA-X:** some system adapters are included in Beaver's System Interface itself, no extra module needed:

| System | id | was |
|---|---|---|
| Call of Cthulhu 7th Edition | `CoC7` | – (built in from the start) |
| Cyberpunk RED | `cyberpunk-red-core` | bsa-cyberpunk-red-core |
| Daggerheart | `daggerheart` | – (new) |
| Dungeons & Dragons Fifth Edition | `dnd5e` | bsa-dnd5e |
| Level Up: Advanced 5th Edition | `a5e` | bsa-a5e |
| Fabula Ultima | `projectfu` | bsa-projectfu |
| Pathfinder First Edition | `pf1` | bsa-pf1 |
| Pathfinder Second Edition | `pf2e` | bsa-pf2e |
| Savage Worlds Adventure Edition | `swade` | bsa-swade |
| Starfinder Second Edition | `sf2e` | – (new) |
| Stars Without Number Revised | `swnr` | bsa-swnr |
| Warhammer Fantasy Roleplay 4th / 5th Edition | `wfrp4e` | bsa-wfrp4e |

A built-in adapter **wins** over a separately installed bsa-x module for the same system: that module's
implementation and its test types are ignored (see the browser console). You can uninstall such a bsa-x module.

## Main Functionality v1
- configurations e.g. list of skills,abilities,currencies
- adjust Currencies
- manipulate Items
- roll on skill,abilities
- UI Dialog Selectbox
- TokenMovement
## How to work with this
### Setup
- register your module to BSI

````javascript
Hooks.on("beavers-system-interface.init", async function () {
    beaversSystemInterface.addModule("beavers-crafting");
});
````
- enable your module only when a BSA implementation for the current system is found

````javascript
Hooks.once("beavers-system-interface.ready", async function () {

}
````
### Use BeaversSystemInterface

your module can access all "System" interface methods and properties:

[functions](https://github.com/AngryBeaver/beavers-system-interface/wiki/Beaver's-System-Interface)

[types.ts](https://github.com/AngryBeaver/beavers-system-interface/blob/main/src/types.ts)

e.g.
````javascript
const selection = await beaversSystemInterface.uiDialogSelect({
    choices:[
    {text:"Carpenter's Tools:8",img:".."},
    {text:"Cartographer's Tools:8",img:".."},
    {text:"Weaver's Tools:8",img:".."},
    {text:"Alchemist's Supplies:8",img:".."}
  ]
});
````

![img.png](https://github.com/AngryBeaver/beavers-system-interface/blob/main/pictures/dropdown.png)


## TypeScript Support

When you use typescript for your module development,
you can attach the types for beaversSystemInterface so your IDE can help you with spellings and autocompletion.
There should be a npm package in the same version as the module.

package.json
````json
{
  ...
  "devDependencies": {
    "beavers-system-interface": "^1.0.6"
  }
}
````
tsconfig.json
````json
{
  "compilerOptions": {
    ...
    "types": [ "beavers-system-interface/src"]
  }
}
````
## How to write BSA-X implementations
### Setup
- register your BSA-X to BSI
````javascript
Hooks.on("beavers-system-interface.init", async function(){
  beaversSystemInterface.register(new Dnd5e());
});
````
### Implement the SystemApi
create A class that implements the SystemApi
````typescript
export class Dnd5e implements SystemApi {
  
}
````
and then implement it [SystemApi](https://github.com/AngryBeaver/beavers-system-interface/blob/main/src/types.ts)

some methods have a default implementation see
[functions](https://github.com/AngryBeaver/beavers-system-interface/wiki/Beaver's-System-Interface)

Set your version to the major version of the SystemApi you implement.

### Built-in adapters (src/bsa/&lt;system&gt;)
An adapter can also live inside this module, one directory per system:
```
src/bsa/<system>/index.ts   exports a BuiltinBsa: { system, create(), testClasses() }
src/bsa/<system>/*.ts       the SystemApi implementation and its test classes
src/bsa/<system>/bsa.css    copied to bsa/<system>/bsa.css, loaded only when that system runs
```
and is listed in `src/bsa/index.ts`. Changelog entries for an adapter start with its system id, e.g. `- swnr: …`. It is registered before `beavers-system-interface.init` is called, so it wins over
a bsa-x module; its test classes are registered before `beavers-system-interface.ready`, so they win too.

## Why this module

- ### Request for another system
  I got requested to make my module available for another system.
  I did not know this system, so I searched for a way to allow others to write the system dependent parts for their
  system they know without breaking my module.
- ### Discussion about "open gaming Licence"
  With the discussion of wizards of the coast "open gaming licence", I do no longer want to write a module explicitly
  for dnd
  especially if I can get sued for any or no reasons. So I decided to rewrite my module system agnostic. Then I only
  need to write an implementation of BSI for dnd5e, this implementation does not enable anyone todo anything it just
  connects an interface to its implementation this can not be sued.
 - ### Multiple modules use the same code
  

