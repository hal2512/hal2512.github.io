import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const source=fs.readFileSync(new URL('../src/data/portfolio-data.ts',import.meta.url),'utf8');
const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
const sandbox={exports:{}};vm.runInNewContext(js,sandbox);
const {projects,personalInfo,skillCategories}=sandbox.exports;
test('About and skills acknowledge agent work without replacing the ML focus',()=>{
 assert.match(personalInfo.bio,/83M\+ events/);
 assert.match(personalInfo.bio,/agent-assisted workflows/);
 const group=skillCategories.find(g=>g.category==='Agents & automation');
 assert.ok(group,'agent skills group missing');
 assert.match(group.skills,/MCP/);
 assert.match(group.skills,/task orchestration/);
 assert.doesNotMatch(group.skills,/fine.tun|foundation model training/i);
});
test('agent-system project follows BSH and has public-safe metadata',()=>{
 const index=projects.findIndex(p=>p.id==='personal-ai-agent-system');
 assert.ok(index>=0,'agent project missing');
 assert.equal(projects[index-1].id,'bsh-next-cup-prediction');
 const project=projects[index];
 assert.equal(project.name,'Personal AI Agent System & Mission Control');
 assert.equal(project.status,'active');
 assert.equal(project.coverImage,'/journey/building-mission-control/pixel-research-lab.webp');
 assert.ok(project.techStack.includes('MCP'));
 assert.equal(project.liveUrl,undefined,'never link the private backend as a public demo');
 assert.equal(project.githubUrl,undefined,'do not invent a public source repository');
 assert.match(project.coverImageAlt,/staged/i);
 assert.match(project.coverImageCaption,/staged/i);
 assert.match(project.description,/agents implemented|agents handled|agent-assisted/i);
});
test('Part 9 keeps its original date and clearly dates its extension',()=>{
 const post=fs.readFileSync(new URL('../src/content/journey/building-mission-control.md',import.meta.url),'utf8');
 assert.match(post,/^date: 2026-11-17$/m);
 assert.ok(post.match(/^summary: (.*)$/m)[1].length<=160);
 assert.match(post,/## December 3, 2026: from a pixel office to an agent research lab/);
 assert.match(post,/Holographic Research Lab/);
 assert.match(post,/Pixel Research Lab/);
 assert.match(post,/<video controls muted playsinline preload="metadata"/);
 assert.doesNotMatch(post,/<video[^>]*autoplay/i);
});
test('public evidence media exists and stays within the page-size budget',()=>{
 const dir=new URL('../public/journey/building-mission-control/',import.meta.url);
 for(const name of ['mission-control-jarvis.webp','pixel-research-lab.webp']) {
  const size=fs.statSync(new URL(name,dir)).size;
  assert.ok(size>1000&&size<400000,name);
 }
 const size=fs.statSync(new URL('lab-activity-demo.mp4',dir)).size;
 assert.ok(size>10000&&size<2000000,'keep the short demo small');
});
