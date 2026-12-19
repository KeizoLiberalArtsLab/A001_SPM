import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {makeAxis,tickLabel} from '../dist/plot-axis.mjs';
const source=fs.readFileSync(new URL('../dist/app.js',import.meta.url),'utf8');
const fn=source.slice(source.indexOf('function chartSVG('),source.indexOf('function clusterTable('));
test('chart uses zero ticks, manual bounds and clips plotted data',()=>{
 const context={makeAxis,tickLabel,plotCounter:0,plotSettings:{},result:{x:[0,50,100]},snapshot:{xlabel:'time (%)'},esc:String,num:(v,d=3)=>Number(v).toLocaleString('en-US',{maximumFractionDigits:d})};
 vm.createContext(context);vm.runInContext(fn,context);
 const args={series:[{values:[12,18,25],name:'A',color:'blue'}],title:'Mean',ylabel:'Value'};
 let svg=context.chartSVG(args);assert(Number(svg.match(/data-axis-min="([^"]+)"/)[1])>0);assert(svg.includes('data-data-min="12"'));assert(svg.includes('overflow="hidden"'));assert(svg.includes('time (%)'));
 context.plotCounter=0;context.plotSettings={0:{min:-10,max:20,step:10}};
 svg=context.chartSVG(args);assert(svg.includes('data-axis-min="-10"'));assert(svg.includes('data-axis-max="20"'));assert(svg.includes('>10</text>'));
});

test('horizontal axis stays at zero to 100 for a partial input range',()=>{
 const context={makeAxis,tickLabel,plotCounter:0,plotSettings:{},result:{x:[20,50,80]},snapshot:{xlabel:'time (%)'},esc:String,num:String};
 vm.createContext(context);vm.runInContext(fn,context);
 const svg=context.chartSVG({series:[{values:[1,2,3],color:'blue'}],title:'Mean',ylabel:'Value'});
 assert(svg.includes('>0</text>'));assert(svg.includes('>100</text>'));
 assert(svg.includes('M221.60,'));
});
test('cluster table rounds displayed endpoints without changing source precision',()=>{
 const context={num:(v,d=3)=>Number(v).toLocaleString('en-US',{maximumFractionDigits:d}),esc:String,pLabel:String};
 vm.createContext(context);vm.runInContext(source.slice(source.indexOf('function clusterTable('),source.indexOf('function plotSection(')),context);
 const cluster={start:12.34,end:67.89,p:.01,significant:true};
 const html=context.clusterTable({clusters:[cluster]});
 assert(html.includes('<td>12</td><td>68</td>'));assert.equal(cluster.start,12.34);assert.equal(cluster.end,67.89);
});

test('monochrome uses grayscale and distinct line types; annotations use the appropriate p value',()=>{
 const context={makeAxis,tickLabel,plotCounter:0,plotSettings:{},monochrome:false,result:{x:[0,50,100]},snapshot:{xlabel:'time (%)'},esc:String,num:String};
 vm.createContext(context);vm.runInContext(fn,context);
 const args={series:['#2270c7','#e07844','#149489'].map((color,i)=>({values:[i,2,3],name:String(i),color})),title:'Mean',ylabel:'Value',clusters:[{start:12.34,end:67.89,p:.005,pAdjusted:.015,significant:true},{start:80,end:90,p:.2,significant:false}]};
 const color=context.chartSVG(args);assert(color.includes('stroke="#2270c7"'));assert(color.includes('>**</text>'));assert.equal((color.match(/class="significance-range"/g)||[]).length,1);assert(color.includes('M166.6012'));
 context.monochrome=true;
 const mono=context.chartSVG(args);assert(mono.includes('stroke-dasharray="10 5"'));assert(mono.includes('stroke-dasharray="2 5"'));
 assert((mono.match(/#[0-9a-f]{6}/gi)||[]).every(h=>h.slice(1,3)===h.slice(3,5)&&h.slice(3,5)===h.slice(5,7)));
 assert(context.chartSVG({...args,adjusted:true}).includes('>*</text>'));
 assert(!context.chartSVG({...args,clusters:[]}).includes('significance-range'));
 context.monochrome=false;assert(context.chartSVG(args).includes('stroke="#2270c7"'));
 assert(context.chartSVG(args).includes('class="significance-highlight"'));
 context.highlight=false;
 const unhighlighted=context.chartSVG(args);
 assert(!unhighlighted.includes('class="significance-highlight"'));
 assert(unhighlighted.includes('class="significance-range"'));
 assert(unhighlighted.includes('>**</text>'));
 context.highlight=true;assert(context.chartSVG(args).includes('class="significance-highlight"'));
});


test('effect curve renders every point and highlights only significant SPM intervals',()=>{
 const context={resultComparisonLabel:t=>t.label,expandedEffectPlots:new Set(),makeAxis,tickLabel,plotCounter:0,plotSettings:{},highlight:true,result:{x:Array.from({length:101},(_,i)=>i)},snapshot:{xlabel:'time (%)'},esc:String,num:String,plotSection:(id,title,svg,caption)=>`<section id="${id}">${title}${svg}${caption}</section>`};
 vm.createContext(context);vm.runInContext(fn,context);
 vm.runInContext(source.slice(source.indexOf('function effectPlot('),source.indexOf('function renderResults()')),context);
 const effect={effectSize:{metric:'cohen_dz',values:Array.from({length:101},(_,i)=>Math.sin(i/20))},clusters:[{start:20.5,end:40.7,p:.01,significant:true},{start:60,end:70,p:.2,significant:false}]};
 const svg=context.effectPlot(effect,'effect-plot');
 assert(svg.startsWith('<details'));assert(!svg.includes('data-effect-id="effect-plot" open'));
 context.expandedEffectPlots.add('effect-plot');assert(context.effectPlot(effect,'effect-plot').includes('data-effect-id="effect-plot" open'));
 assert(svg.includes('Cohen’s d_z'));assert.equal((svg.match(/class="significance-highlight"/g)||[]).length,1);
 const curve=svg.match(/<path d="(M[^"]+)" fill="none" stroke="#149489"/)[1];
 assert.equal((curve.match(/L/g)||[]).length,100);
 assert(context.effectPlot({...effect,clusters:[]},'effect-plot').includes('Cohen’s d_z'));
 assert(!context.effectPlot({...effect,clusters:[]},'effect-plot').includes('significance-highlight'));

});
