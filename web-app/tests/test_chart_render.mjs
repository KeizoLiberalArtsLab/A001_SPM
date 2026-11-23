import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {makeAxis,tickLabel} from '../dist/plot-axis.mjs';
const source=fs.readFileSync(new URL('../dist/app.js',import.meta.url),'utf8');
const fn=source.slice(source.indexOf('function chartSVG('),source.indexOf('function clusterTable('));
test('chart uses zero ticks, manual bounds and clips plotted data',()=>{
 const context={makeAxis,tickLabel,plotCounter:0,plotSettings:{},result:{x:[0,50,100]},snapshot:{xlabel:'time (%)'},esc:String,num:String};
 vm.createContext(context);vm.runInContext(fn,context);
 const args={series:[{values:[12,18,25],name:'A',color:'blue'}],title:'Mean',ylabel:'Value'};
 let svg=context.chartSVG(args);assert(Number(svg.match(/data-axis-min="([^"]+)"/)[1])>0);assert(svg.includes('data-data-min="12"'));assert(svg.includes('overflow="hidden"'));assert(svg.includes('time (%)'));
 context.plotCounter=0;context.plotSettings={0:{min:-10,max:20,step:10}};
 svg=context.chartSVG(args);assert(svg.includes('data-axis-min="-10"'));assert(svg.includes('data-axis-max="20"'));assert(svg.includes('>10</text>'));
});
