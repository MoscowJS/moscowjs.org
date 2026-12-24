import{r as e,t}from"./rolldown-runtime.BLXQ4ufn.js";import{t as n}from"./react.Dp0twPaS.js";import{n as r,r as i,t as a}from"./typography.BF8VYMaZ.js";import{t as o}from"./jsx-runtime.D6-ELvFf.js";var s=e(n()),c=s.createContext(null),l=t(((e,t)=>{t.exports=`SECRET_DO_NOT_PASS_THIS_OR_YOU_WILL_BE_FIRED`})),u=t(((e,t)=>{var n=l();function r(){}function i(){}i.resetWarningCache=r,t.exports=function(){function e(e,t,r,i,a,o){if(o!==n){var s=Error("Calling PropTypes validators directly is not supported by the `prop-types` package. Use PropTypes.checkPropTypes() to call them. Read more at http://fb.me/use-check-prop-types");throw s.name=`Invariant Violation`,s}}e.isRequired=e;function t(){return e}var a={array:e,bigint:e,bool:e,func:e,number:e,object:e,string:e,symbol:e,any:e,arrayOf:t,element:e,elementType:e,instanceOf:t,node:e,objectOf:t,oneOf:t,oneOfType:t,shape:t,exact:t,checkPropTypes:i,resetWarningCache:r};return a.PropTypes=a,a}})),d=t(((e,t)=>{t.exports=u()()})),f=e(d());function p(){return(p=Object.assign||function(e){for(var t=1;t<arguments.length;t++){var n=arguments[t];for(var r in n)Object.prototype.hasOwnProperty.call(n,r)&&(e[r]=n[r])}return e}).apply(this,arguments)}function m(e,t){if(e==null)return{};var n=h(e,t),r,i;if(Object.getOwnPropertySymbols){var a=Object.getOwnPropertySymbols(e);for(i=0;i<a.length;i++)r=a[i],t.indexOf(r)>=0||Object.prototype.propertyIsEnumerable.call(e,r)&&(n[r]=e[r])}return n}function h(e,t){if(e==null)return{};for(var n={},r=Object.keys(e),i,a=0;a<r.length;a++)i=r[a],t.indexOf(i)>=0||(n[i]=e[i]);return n}var g=s.forwardRef(function(e,t){var n=e.color,r=n===void 0?`currentColor`:n,i=e.size,a=i===void 0?24:i,o=m(e,[`color`,`size`]);return s.createElement(`svg`,p({ref:t,xmlns:`http://www.w3.org/2000/svg`,width:a,height:a,viewBox:`0 0 24 24`,fill:`none`,stroke:r,strokeWidth:`2`,strokeLinecap:`round`,strokeLinejoin:`round`},o),s.createElement(`path`,{d:`M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3`}))});g.propTypes={color:f.default.string,size:f.default.oneOfType([f.default.string,f.default.number])},g.displayName=`ThumbsUp`;function _(){return(_=Object.assign||function(e){for(var t=1;t<arguments.length;t++){var n=arguments[t];for(var r in n)Object.prototype.hasOwnProperty.call(n,r)&&(e[r]=n[r])}return e}).apply(this,arguments)}function v(e,t){if(e==null)return{};var n=y(e,t),r,i;if(Object.getOwnPropertySymbols){var a=Object.getOwnPropertySymbols(e);for(i=0;i<a.length;i++)r=a[i],t.indexOf(r)>=0||Object.prototype.propertyIsEnumerable.call(e,r)&&(n[r]=e[r])}return n}function y(e,t){if(e==null)return{};for(var n={},r=Object.keys(e),i,a=0;a<r.length;a++)i=r[a],t.indexOf(i)>=0||(n[i]=e[i]);return n}var b=s.forwardRef(function(e,t){var n=e.color,r=n===void 0?`currentColor`:n,i=e.size,a=i===void 0?24:i,o=v(e,[`color`,`size`]);return s.createElement(`svg`,_({ref:t,xmlns:`http://www.w3.org/2000/svg`,width:a,height:a,viewBox:`0 0 24 24`,fill:`none`,stroke:r,strokeWidth:`2`,strokeLinecap:`round`,strokeLinejoin:`round`},o),s.createElement(`path`,{d:`M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2`}),s.createElement(`circle`,{cx:`12`,cy:`7`,r:`4`}))});b.propTypes={color:f.default.string,size:f.default.oneOfType([f.default.string,f.default.number])},b.displayName=`User`;var x=i.div`
  border: 2px solid var(--color-primary);
  border-radius: ${r(.1)};
  padding: ${r(.5)};

  margin-bottom: ${r(1)};

  > *:last-child {
    margin-bottom: 0;
  }
`,S=function(e){return e.auto=`auto`,e.top=`flex-start`,e.bottom=`flex-end`,e.center=`center`,e}({}),C=o(),w=i.div`
  margin-bottom: ${r(1)};

  &::after {
    content: '';
    display: table;
    clear: both;
  }

  @media screen and (min-width: 600px) {
    display: flex;
  }
`,T=i.div`
  width: ${({$size:e})=>a(e)};
  max-width: 100%;
  flex: 0 0 auto;
  order: ${({$position:e})=>+(e===`right`)};
  line-height: 1;
  align-self: ${({$verticalAlign:e=`auto`})=>S[e]};

  ${({$position:e})=>e===`right`?`margin-left: ${r(.5)};`:`margin-right: ${r(.5)};`}

  ${({$size:e})=>e===`xxs`||e===`xs`?`
    float: left;
  `:``}

  ${({$size:e})=>e===`s`?`
    @media screen and (min-width: 375px) {
      float: left;
    }
  `:``}

  ${({$size:e})=>e===`m`?`
    @media screen and (min-width: 530px) {
      float: left;
    }
  `:``}

  @media screen and (min-width: 600px) {
    float: none;
  }
`,E=({size:e,src:t,alt:n,verticalAlign:r,position:i})=>C.jsx(T,{$position:i,$size:e,$verticalAlign:r,children:C.jsx(`img`,{src:t,alt:n})}),D=({size:e,Icon:t,verticalAlign:n,position:r})=>C.jsx(T,{$position:r,$size:e,$verticalAlign:n,children:C.jsx(t,{size:a(e),"aria-hidden":`true`,focusable:`false`})}),O=i.div`
  flex: 1 1 auto;
  align-self: ${({$verticalAlign:e=`auto`})=>S[e]};

  > *:last-child {
    margin: 0;
  }
`,k=i.h3`
  font-size: ${r(1)};
  font-weight: 600;
  margin-bottom: ${r(.5)};
`,A=i.div`
  font-size: ${r(.5)};
`;w.Image=E,w.Content=O,w.Header=k,w.Icon=D,w.Meta=A,w.ImageContainer=T;var j=i(w.Header)`
  font-family: 'Source Sans Pro', sans-serif;
  font-size: ${r(.75)};
  line-height: 1.1;
  margin-bottom: 0;
`,M=({Icon:e,image:t,imageAlt:n=``,title:r,children:i})=>C.jsxs(w,{children:[e&&C.jsx(w.Icon,{verticalAlign:`center`,size:`xxs`,Icon:e}),t&&C.jsx(w.Image,{src:t,alt:n}),C.jsxs(w.Content,{$verticalAlign:`center`,children:[C.jsx(j,{as:`p`,children:r}),i]})]}),N=new Intl.DateTimeFormat(`ru-RU`,{day:`numeric`,month:`long`,year:`numeric`,hour:`2-digit`,minute:`2-digit`,hourCycle:`h23`});function P(e){let t=N.formatToParts(new Date(e||0)),n=``,r=``,i=``,a=``,o=``;for(let e of t)e.type===`day`?n=e.value:e.type===`month`?r=e.value:e.type===`year`?i=e.value:e.type===`hour`?a=e.value:e.type===`minute`&&(o=e.value);return`${n} ${r} ${i}, ${a}:${o}`}var F=function(){return(F=Object.assign||function(e){for(var t,n=1,r=arguments.length;n<r;n++)for(var i in t=arguments[n])Object.prototype.hasOwnProperty.call(t,i)&&(e[i]=t[i]);return e}).apply(this,arguments)},I={loading:!0,value:{keys:[],values:[]}},L=function(e,t){switch(t.type){case`add`:return t.snapshot?F({},e,{error:void 0,value:z(e.value,t.snapshot,t.previousKey)}):e;case`change`:return t.snapshot?F({},e,{error:void 0,value:B(e.value,t.snapshot)}):e;case`error`:return F({},e,{error:t.error,loading:!1,value:{keys:void 0,values:void 0}});case`move`:return t.snapshot?F({},e,{error:void 0,value:H(e.value,t.snapshot,t.previousKey)}):e;case`remove`:return t.snapshot?F({},e,{error:void 0,value:V(e.value,t.snapshot)}):e;case`reset`:return I;case`value`:return F({},e,{error:void 0,loading:!1,value:R(t.snapshots)});case`empty`:return F({},e,{loading:!1,value:{keys:void 0,values:void 0}});default:return e}},R=function(e){if(!e)return{keys:[],values:[]};var t=[],n=[];return e.forEach(function(e){e.key&&(t.push(e.key),n.push(e))}),{keys:t,values:n}},z=function(e,t,n){if(!t.key)return e;var r=e.keys,i=e.values;if(!n)return{keys:r?[t.key].concat(r):[t.key],values:i?[t].concat(i):[t]};var a=r?r.indexOf(n):0;return{keys:r?r.slice(0,a+1).concat([t.key],r.slice(a+1)):[t.key],values:i?i.slice(0,a+1).concat([t],i.slice(a+1)):[t]}},B=function(e,t){if(!t.key)return e;var n=e.keys,r=e.values,i=n?n.indexOf(t.key):0;return F({},e,{values:r?r.slice(0,i).concat([t],r.slice(i+1)):[t]})},V=function(e,t){if(!t.key)return e;var n=e.keys,r=e.values,i=n?n.indexOf(t.key):0;return{keys:n?n.slice(0,i).concat(n.slice(i+1)):[],values:r?r.slice(0,i).concat(r.slice(i+1)):[]}},H=function(e,t,n){return z(V(e,t),t,n)},U=(function(){return s.useReducer(L,I)}),W=function(e,t,n){var r=s.useRef(e);return s.useEffect(function(){t(e,r.current)||(r.current=e,n&&n())}),r},G=function(e,t){var n=!e&&!t,r=!!e&&!!t&&e.isEqual(t);return n||r},K=function(e,t){return W(e,G,t)},q=function(e){var t=U(),n=t[0],r=t[1],i=K(e,function(){return r({type:`reset`})}).current;s.useEffect(function(){if(!i)r({type:`empty`});else{var e=function(e,t){r({type:`add`,previousKey:t,snapshot:e})},t=function(e){r({type:`change`,snapshot:e})},n=function(e,t){r({type:`move`,previousKey:t,snapshot:e})},a=function(e){r({type:`remove`,snapshot:e})},o=function(e){r({type:`error`,error:e})},s=function(e){r({type:`value`,snapshots:e})},c;i.once(`value`,function(t){var n=t.val()?Object.keys(t.val()).length:0;if(n===0)c=i.on(`child_added`,e,o),s([]);else{var r=[];c=i.on(`child_added`,function(t,i){n>0?(n--,r.push(t),n===0&&s(r)):e(t,i)},o)}},o);var l=i.on(`child_changed`,t,o),u=i.on(`child_moved`,n,o),d=i.on(`child_removed`,a,o);return function(){i.off(`child_added`,c),i.off(`child_changed`,l),i.off(`child_moved`,u),i.off(`child_removed`,d)}}},[r,i]);var a=[n.value.values,n.loading,n.error];return s.useMemo(function(){return a},a)};export{b as a,c,x as i,P as n,g as o,M as r,d as s,q as t};