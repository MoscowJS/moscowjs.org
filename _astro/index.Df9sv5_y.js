import{j as S}from"./jsx-runtime.DMpY_oO-.js";import{r as h,q as $}from"./typography.Jo4c9cIu.js";import{r as s}from"./index.AhvsEEQD.js";function we(e,r,t){return r in e?Object.defineProperty(e,r,{value:t,enumerable:!0,configurable:!0,writable:!0}):e[r]=t,e}function ee(e,r){var t=Object.keys(e);if(Object.getOwnPropertySymbols){var n=Object.getOwnPropertySymbols(e);r&&(n=n.filter(function(a){return Object.getOwnPropertyDescriptor(e,a).enumerable})),t.push.apply(t,n)}return t}function k(e){for(var r=1;r<arguments.length;r++){var t=arguments[r]!=null?arguments[r]:{};r%2?ee(Object(t),!0).forEach(function(n){we(e,n,t[n])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(t)):ee(Object(t)).forEach(function(n){Object.defineProperty(e,n,Object.getOwnPropertyDescriptor(t,n))})}return e}function w(e,r){if(e==null)return{};var t={},n=Object.keys(e),a,u;for(u=0;u<n.length;u++)a=n[u],!(r.indexOf(a)>=0)&&(t[a]=e[a]);return t}function Ee(e,r){if(e){if(typeof e=="string")return re(e,r);var t=Object.prototype.toString.call(e).slice(8,-1);if(t==="Object"&&e.constructor&&(t=e.constructor.name),t==="Map"||t==="Set")return Array.from(e);if(t==="Arguments"||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t))return re(e,r)}}function re(e,r){(r==null||r>e.length)&&(r=e.length);for(var t=0,n=new Array(r);t<r;t++)n[t]=e[t];return n}function Or(e,r){var t;if(typeof Symbol>"u"||e[Symbol.iterator]==null){if(Array.isArray(e)||(t=Ee(e))||r){t&&(e=t);var n=0;return function(){return n>=e.length?{done:!0}:{done:!1,value:e[n++]}}}throw new TypeError(`Invalid attempt to iterate non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}return t=e[Symbol.iterator](),t.next.bind(t)}var de=s.createContext({});function Se(e,r,t){return r in e?Object.defineProperty(e,r,{value:t,enumerable:!0,configurable:!0,writable:!0}):e[r]=t,e}function te(e,r){var t=Object.keys(e);if(Object.getOwnPropertySymbols){var n=Object.getOwnPropertySymbols(e);r&&(n=n.filter(function(a){return Object.getOwnPropertyDescriptor(e,a).enumerable})),t.push.apply(t,n)}return t}function C(e){for(var r=1;r<arguments.length;r++){var t=arguments[r]!=null?arguments[r]:{};r%2?te(Object(t),!0).forEach(function(n){Se(e,n,t[n])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(t)):te(Object(t)).forEach(function(n){Object.defineProperty(e,n,Object.getOwnPropertyDescriptor(t,n))})}return e}function z(e,r){if(e==null)return{};var t={},n=Object.keys(e),a,u;for(u=0;u<n.length;u++)a=n[u],!(r.indexOf(a)>=0)&&(t[a]=e[a]);return t}function Ce(e,r){if(e){if(typeof e=="string")return ne(e,r);var t=Object.prototype.toString.call(e).slice(8,-1);if(t==="Object"&&e.constructor&&(t=e.constructor.name),t==="Map"||t==="Set")return Array.from(e);if(t==="Arguments"||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t))return ne(e,r)}}function ne(e,r){(r==null||r>e.length)&&(r=e.length);for(var t=0,n=new Array(r);t<r;t++)n[t]=e[t];return n}function ae(e,r){var t;if(typeof Symbol>"u"||e[Symbol.iterator]==null){if(Array.isArray(e)||(t=Ce(e))||r){t&&(e=t);var n=0;return function(){return n>=e.length?{done:!0}:{done:!1,value:e[n++]}}}throw new TypeError(`Invalid attempt to iterate non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}return t=e[Symbol.iterator](),t.next.bind(t)}function _e(e){return typeof e=="function"}var Te=function(r,t,n){n===void 0&&(n=t.children);var a=s.useContext(de);if(a.useCreateElement)return a.useCreateElement(r,t,n);if(typeof r=="string"&&_e(n)){t.children;var u=z(t,["children"]);return n(u)}return s.createElement(r,t,n)};function Pe(e,r,t){return r in e?Object.defineProperty(e,r,{value:t,enumerable:!0,configurable:!0,writable:!0}):e[r]=t,e}function ue(e,r){var t=Object.keys(e);if(Object.getOwnPropertySymbols){var n=Object.getOwnPropertySymbols(e);r&&(n=n.filter(function(a){return Object.getOwnPropertyDescriptor(e,a).enumerable})),t.push.apply(t,n)}return t}function _(e){for(var r=1;r<arguments.length;r++){var t=arguments[r]!=null?arguments[r]:{};r%2?ue(Object(t),!0).forEach(function(n){Pe(e,n,t[n])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(t)):ue(Object(t)).forEach(function(n){Object.defineProperty(e,n,Object.getOwnPropertyDescriptor(t,n))})}return e}function Ae(e,r){if(e==null)return{};var t={},n=Object.keys(e),a,u;for(u=0;u<n.length;u++)a=n[u],!(r.indexOf(a)>=0)&&(t[a]=e[a]);return t}function je(e){return typeof e=="object"&&e!=null}function X(e){var r;if(!je(e))return!1;var t=Object.getPrototypeOf(e);return t==null?!0:((r=t.constructor)===null||r===void 0?void 0:r.toString())===Object.toString()}function oe(e,r){for(var t=Object.keys(e),n={},a={},u=0,l=t;u<l.length;u++){var i=l[u];r.indexOf(i)>=0?n[i]=e[i]:a[i]=e[i]}return[n,a]}function ie(e,r){if(r===void 0&&(r=[]),!X(e.state))return oe(e,r);var t=oe(e,[].concat(r,["state"])),n=t[0],a=t[1],u=n.state,l=Ae(n,["state"]);return[_(_({},u),l),a]}function L(e,r){if(e===r)return!0;if(!e||!r||typeof e!="object"||typeof r!="object")return!1;var t=Object.keys(e),n=Object.keys(r),a=t.length;if(n.length!==a)return!1;for(var u=0,l=t;u<l.length;u++){var i=l[u];if(e[i]!==r[i])return!1}return!0}function ce(e){return e.name==="normalizePropsAreEqualInner"?e:function(t,n){return!X(t.state)||!X(n.state)?e(t,n):e(_(_({},t.state),t),_(_({},n.state),n))}}function $e(e){return s.forwardRef(e)}function De(e,r){return s.memo(e,r)}function T(e){var r=e.as,t=e.useHook,n=e.memo,a=e.propsAreEqual,u=a===void 0?t?.unstable_propsAreEqual:a,l=e.keys,i=l===void 0?t?.__keys||[]:l,c=e.useCreateElement,o=c===void 0?Te:c,f=function(g,v){var m=g.as,d=m===void 0?r:m,b=z(g,["as"]);if(t){var y,E=ie(b,i),U=E[0],D=E[1],A=t(U,C({ref:v},D)),R=A.wrapElement,I=z(A,["wrapElement"]),K=((y=d.render)===null||y===void 0?void 0:y.__keys)||d.__keys,N=K&&ie(b,K)[0],q=N?C(C({},I),N):I,H=o(d,q);return R?R(H):H}return o(d,C({ref:v},b))};return f=$e(f),n&&(f=De(f,u&&ce(u))),f.__keys=i,f.unstable_propsAreEqual=ce(u||L),f}function ve(e,r){s.useDebugValue(e);var t=s.useContext(de);return t[e]!=null?t[e]:r}function Re(e,r,t){r===void 0&&(r={}),t===void 0&&(t={});var n="use"+e+"Props";s.useDebugValue(n);var a=ve(n);return a?a(r,t):t}function Ie(e,r,t){r===void 0&&(r={}),t===void 0&&(t={});var n="use"+e+"Options";s.useDebugValue(n);var a=ve(n);return a?C(C({},r),a(r,t)):r}function Ke(e){return Array.isArray(e)?e:typeof e<"u"?[e]:[]}function P(e){var r,t,n=Ke(e.compose),a=function(c,o){if(e.useOptions&&(c=e.useOptions(c,o)),e.name&&(c=Ie(e.name,c,o)),e.compose)for(var f=ae(n),p;!(p=f()).done;){var g=p.value;c=g.__useOptions(c,o)}return c},u=function(c,o,f){if(c===void 0&&(c={}),o===void 0&&(o={}),f===void 0&&(f=!1),f||(c=a(c,o)),e.useProps&&(o=e.useProps(c,o)),e.name&&(o=Re(e.name,c,o)),e.compose)if(e.useComposeOptions&&(c=e.useComposeOptions(c,o)),e.useComposeProps)o=e.useComposeProps(c,o);else for(var p=ae(n),g;!(g=p()).done;){var v=g.value;o=v(c,o,!0)}var m={},d=o||{};for(var b in d)d[b]!==void 0&&(m[b]=d[b]);return m};u.__useOptions=a;var l=n.reduce(function(i,c){return i.push.apply(i,c.__keys||[]),i},[]);return u.__keys=[].concat(l,((r=e.useState)===null||r===void 0?void 0:r.__keys)||[],e.keys||[]),u.unstable_propsAreEqual=e.propsAreEqual||((t=n[0])===null||t===void 0?void 0:t.unstable_propsAreEqual)||L,u}function se(e,r){r===void 0&&(r=null),e&&(typeof e=="function"?e(r):e.current=r)}function W(e,r){return s.useMemo(function(){return e==null&&r==null?null:function(t){se(e,t),se(r,t)}},[e,r])}var Ne=["button","color","file","image","reset","submit"];function V(e){if(e.tagName==="BUTTON")return!0;if(e.tagName==="INPUT"){var r=e;return Ne.indexOf(r.type)!==-1}return!1}function G(e){return e?e.ownerDocument||e:document}var Y;try{Y=window}catch{}function He(e){return e&&G(e).defaultView||Y}function Me(){var e=He();return!!(typeof e<"u"&&e.document&&e.document.createElement)}var be=Me(),ge=be?s.useLayoutEffect:s.useEffect;function x(e){var r=s.useRef(e);return ge(function(){r.current=e}),r}function Le(e){return e.target===e.currentTarget}function Ue(e){var r=G(e),t=r.activeElement;return t!=null&&t.nodeName?t:null}function me(e,r){return e===r||e.contains(r)}function qe(e){var r=Ue(e);if(!r)return!1;if(me(e,r))return!0;var t=r.getAttribute("aria-activedescendant");return t?t===e.id?!0:!!e.querySelector("#"+t):!1}function Be(e){return!me(e.currentTarget,e.target)}function M(e){return be?window.navigator.userAgent.indexOf(e)!==-1:!1}function Fe(e,r){return"matches"in e?e.matches(r):"msMatchesSelector"in e?e.msMatchesSelector(r):e.webkitMatchesSelector(r)}var pe="input:not([type='hidden']):not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], button:not([disabled]), [tabindex], iframe, object, embed, area[href], audio[controls], video[controls], [contenteditable]:not([contenteditable='false'])";function ze(e){var r=e;return r.offsetWidth>0||r.offsetHeight>0||e.getClientRects().length>0}function Xe(e){var r=parseInt(e.getAttribute("tabindex")||"0",10);return r<0}function ye(e){return Fe(e,pe)&&ze(e)}function le(e){return ye(e)&&!Xe(e)}function he(e,r){var t=Array.from(e.querySelectorAll(pe)),n=t.filter(le);return le(e)&&n.unshift(e),!n.length&&r?t:n}function xr(e,r){var t=he(e,r),n=t[0];return n||null}function wr(e,r){var t=he(e,r);return t[t.length-1]||null}var Ye=["unstable_system"],ke=P({name:"Role",keys:Ye,propsAreEqual:function(r,t){var n=r.unstable_system,a=w(r,["unstable_system"]),u=t.unstable_system,l=w(t,["unstable_system"]);return n!==u&&!L(n,u)?!1:L(a,l)}});T({as:"div",useHook:ke});var We=["disabled","focusable"],Ve=M("Mac")&&!M("Chrome")&&(M("Safari")||M("Firefox"));function fe(e){!qe(e)&&ye(e)&&e.focus()}function Ge(e){return["BUTTON","INPUT","SELECT","TEXTAREA","A"].includes(e.tagName)}function Je(e){return["BUTTON","INPUT","SELECT","TEXTAREA"].includes(e.tagName)}function Qe(e,r,t,n){return e?r&&!t?-1:void 0:r?n:n||0}function F(e,r){return s.useCallback(function(t){var n;(n=e.current)===null||n===void 0||n.call(e,t),!t.defaultPrevented&&r&&(t.stopPropagation(),t.preventDefault())},[e,r])}var J=P({name:"Tabbable",compose:ke,keys:We,useOptions:function(r,t){var n=t.disabled;return k({disabled:n},r)},useProps:function(r,t){var n=t.ref,a=t.tabIndex,u=t.onClickCapture,l=t.onMouseDownCapture,i=t.onMouseDown,c=t.onKeyPressCapture,o=t.style,f=w(t,["ref","tabIndex","onClickCapture","onMouseDownCapture","onMouseDown","onKeyPressCapture","style"]),p=s.useRef(null),g=x(u),v=x(l),m=x(i),d=x(c),b=!!r.disabled&&!r.focusable,y=s.useState(!0),E=y[0],U=y[1],D=s.useState(!0),A=D[0],R=D[1],I=r.disabled?k({pointerEvents:"none"},o):o;ge(function(){var O=p.current;O&&(Ge(O)||U(!1),Je(O)||R(!1))},[]);var K=F(g,r.disabled),N=F(v,r.disabled),q=F(d,r.disabled),H=s.useCallback(function(O){var B;(B=m.current)===null||B===void 0||B.call(m,O);var j=O.currentTarget;if(!O.defaultPrevented&&Ve&&!Be(O)&&V(j)){var xe=requestAnimationFrame(function(){j.removeEventListener("mouseup",Z,!0),fe(j)}),Z=function(){cancelAnimationFrame(xe),fe(j)};j.addEventListener("mouseup",Z,{once:!0,capture:!0})}},[]);return k({ref:W(p,n),style:I,tabIndex:Qe(b,E,A,a),disabled:b&&A?!0:void 0,"aria-disabled":r.disabled?!0:void 0,onClickCapture:K,onMouseDownCapture:N,onMouseDown:H,onKeyPressCapture:q},f)}});T({as:"div",useHook:J});var Ze=["unstable_clickOnEnter","unstable_clickOnSpace"];function er(e){var r=e.currentTarget;return e.isTrusted?V(r)||r.tagName==="INPUT"||r.tagName==="TEXTAREA"||r.tagName==="A"||r.tagName==="SELECT":!1}var Q=P({name:"Clickable",compose:J,keys:Ze,useOptions:function(r){var t=r.unstable_clickOnEnter,n=t===void 0?!0:t,a=r.unstable_clickOnSpace,u=a===void 0?!0:a,l=w(r,["unstable_clickOnEnter","unstable_clickOnSpace"]);return k({unstable_clickOnEnter:n,unstable_clickOnSpace:u},l)},useProps:function(r,t){var n=t.onKeyDown,a=t.onKeyUp,u=w(t,["onKeyDown","onKeyUp"]),l=s.useState(!1),i=l[0],c=l[1],o=x(n),f=x(a),p=s.useCallback(function(v){var m;if((m=o.current)===null||m===void 0||m.call(o,v),!v.defaultPrevented&&!r.disabled&&!v.metaKey&&Le(v)){var d=r.unstable_clickOnEnter&&v.key==="Enter",b=r.unstable_clickOnSpace&&v.key===" ";if(d||b){if(er(v))return;v.preventDefault(),d?v.currentTarget.click():b&&c(!0)}}},[r.disabled,r.unstable_clickOnEnter,r.unstable_clickOnSpace]),g=s.useCallback(function(v){var m;if((m=f.current)===null||m===void 0||m.call(f,v),!v.defaultPrevented&&!r.disabled&&!v.metaKey){var d=r.unstable_clickOnSpace&&v.key===" ";i&&d&&(c(!1),v.currentTarget.click())}},[r.disabled,r.unstable_clickOnSpace,i]);return k({"data-active":i||void 0,onKeyDown:p,onKeyUp:g},u)}});T({as:"button",memo:!0,useHook:Q});function rr(e,r,t){if(typeof Event=="function")return new Event(r,t);var n=G(e).createEvent("Event");return n.initEvent(r,t?.bubbles,t?.cancelable),n}function tr(e,r){return r===-1?e:[].concat(e.slice(0,r),e.slice(r+1))}var nr=["state","setState"],ar=[].concat(nr,["value","checked"]);function ur(e){if(typeof e.checked<"u")return e.checked;if(typeof e.value>"u")return!!e.state;var r=Array.isArray(e.state)?e.state:[];return r.indexOf(e.value)!==-1}function or(e,r){var t=rr(e,"change");Object.defineProperties(t,{type:{value:"change"},target:{value:e},currentTarget:{value:e}}),r?.(t)}function ir(e,r){s.useEffect(function(){var t=e.current;t&&(r.state==="indeterminate"?t.indeterminate=!0:t.indeterminate&&(t.indeterminate=!1))},[r.state,e])}var cr=P({name:"Checkbox",compose:Q,keys:ar,useOptions:function(r,t){var n=t.value,a=t.checked,u=r.unstable_clickOnEnter,l=u===void 0?!1:u,i=w(r,["unstable_clickOnEnter"]);return k({unstable_clickOnEnter:l,value:n,checked:ur(k({checked:a},i))},i)},useProps:function(r,t){var n=t.ref,a=t.onChange,u=t.onClick,l=w(t,["ref","onChange","onClick"]),i=s.useRef(null),c=s.useState(!0),o=c[0],f=c[1],p=x(a),g=x(u);s.useEffect(function(){var d=i.current;d&&(d.tagName!=="INPUT"||d.type!=="checkbox")&&f(!1)},[]),ir(i,r);var v=s.useCallback(function(d){var b=d.currentTarget;if(r.disabled){d.stopPropagation(),d.preventDefault();return}if(p.current&&(o||(b.checked=!b.checked),p.current(d)),!!r.setState)if(typeof r.value>"u")r.setState(!r.checked);else{var y=Array.isArray(r.state)?r.state:[],E=y.indexOf(r.value);E===-1?r.setState([].concat(y,[r.value])):r.setState(tr(y,E))}},[r.disabled,o,r.setState,r.value,r.checked,r.state]),m=s.useCallback(function(d){var b;(b=g.current)===null||b===void 0||b.call(g,d),!d.defaultPrevented&&(o||or(d.currentTarget,v))},[o,v]);return k({ref:W(i,n),role:o?void 0:"checkbox",type:o?"checkbox":void 0,value:o?r.value:void 0,checked:r.checked,"aria-checked":r.state==="indeterminate"?"mixed":r.checked,onChange:v,onClick:m},l)}}),sr=T({as:"input",memo:!0,useHook:cr});const lr=$.span`
  position: relative;
  display: inline-flex;
  flex-direction: row;
  align-items: center;
  cursor: pointer;
  vertical-align: middle;

  .checkbox-toggle-input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    opacity: 0;
    cursor: pointer;
    z-index: 1;
  }

  .checkbox-toggle-faux {
    display: block;
    width: ${h(1.6)};
    height: ${h(1)};
    transition: background-color 0.3s ease, border-color 0.3s ease;
    border-radius: ${h(.5)};
    border: ${h(.1)} solid var(--color-text);
    background-color: #767676;
    position: relative;

    &:after {
      content: '';
      top: 0px;
      bottom: 0px;
      margin: auto;
      width: ${h(.8)};
      height: ${h(.8)};
      transition: all 0.3s ease;
      border-radius: ${h(.4)};
      background-color: var(--color-background);
      background-size: ${h(.6)} ${h(.6)};
      background-position: center;
      background-repeat: no-repeat;
      background-image: ${({$imageOff:e})=>e?`url(${e})`:"none"};
      position: absolute;
      box-sizing: border-box;
      transform: translateX(0);
    }
  }

  .checkbox-toggle-input:checked + .checkbox-toggle-faux {
    border-color: var(--color-links);
    background-color: var(--color-links);

    &:after {
      box-shadow: none;
      transform: translateX(${h(.6)});
      background-image: ${({$imageOn:e})=>e?`url(${e})`:"none"};
    }
  }

  .checkbox-toggle-label {
    margin-left: 0.75rem;
  }

  &:hover {
    .checkbox-toggle-faux {
      background-color: #666666;
    }

    .checkbox-toggle-input:checked + .checkbox-toggle-faux {
      border-color: var(--color-primary-darker);
      background-color: var(--color-primary-darker);
    }

    body.light-mode & .checkbox-toggle-input:checked + .checkbox-toggle-faux {
      border-color: var(--color-text);
      background-color: var(--color-text);
    }
  }

  .checkbox-toggle-input:focus-visible + .checkbox-toggle-faux {
    outline: var(--focus-ring-width) solid var(--focus-ring-outer);
    outline-offset: var(--focus-ring-offset);
    box-shadow: 0 0 0 var(--focus-ring-offset) var(--focus-ring-inner);
  }

  @media (forced-colors: active) {
    .checkbox-toggle-input:focus-visible + .checkbox-toggle-faux {
      outline: var(--focus-ring-width) solid Highlight;
      outline-offset: var(--focus-ring-offset);
      box-shadow: none;
    }
  }
`,Er=({children:e,imageOn:r,imageOff:t,className:n,...a})=>{const u=!!e;return S.jsxs(lr,{as:u?"label":void 0,className:n,$imageOn:r,$imageOff:t,children:[S.jsx(sr,{className:"checkbox-toggle-input",...a}),S.jsx("span",{className:"checkbox-toggle-faux","aria-hidden":"true"}),u&&S.jsx("span",{className:"checkbox-toggle-label",children:e})]})};var fr=[],dr=P({name:"Input",compose:J,keys:fr}),Oe=T({as:"input",memo:!0,useHook:dr});const Sr=$(Oe)`
  border: none;
  transition: box-shadow 0.2s linear;
  background: transparent;
  box-shadow: var(--color-primary) 0px 1px;
  color: var(--color-text);

  &:focus-visible {
    outline: var(--focus-ring-width) solid var(--focus-ring-outer);
    outline-offset: var(--focus-ring-offset);
    box-shadow: 0 0 0 var(--focus-ring-offset) var(--focus-ring-inner);
  }
`,vr=$.textarea`
  display: block;
  border: none;
  transition: box-shadow 0.2s ease;
  font-family: inherit;
  font-size: inherit;
  background: transparent;
  box-shadow: var(--color-primary) 0px 1px;
  color: var(--color-text);
  resize: none;

  overflow-x: hidden;
  overflow-wrap: break-word;

  &:focus-visible {
    outline: var(--focus-ring-width) solid var(--focus-ring-outer);
    outline-offset: var(--focus-ring-offset);
    box-shadow: 0 0 0 var(--focus-ring-offset) var(--focus-ring-inner);
  }
`,Cr=({onChange:e,rows:r=1,autosize:t,value:n,defaultValue:a,...u})=>{const l=s.useRef(null),[i,c]=s.useState(null);s.useEffect(()=>{l?.current&&c((l.current?.scrollHeight-4)/r)},[l,l.current]);const o=s.useCallback(f=>{if(e&&e(f),!t)return;f.target.rows=r;const p=~~(f.target.scrollHeight/i);f.target.rows=p},[e,i]);return S.jsx(Oe,{...u,onChange:o,children:f=>S.jsx(vr,{...f,ref:l,rows:r,value:n,defaultValue:a})})};var br=[],gr=P({name:"Button",compose:Q,keys:br,useProps:function(r,t){var n=t.ref,a=w(t,["ref"]),u=s.useRef(null),l=s.useState(void 0),i=l[0],c=l[1],o=s.useState("button"),f=o[0],p=o[1];return s.useEffect(function(){var g=u.current;g&&(V(g)||(g.tagName!=="A"&&c("button"),p(void 0)))},[]),k({ref:W(u,n),role:i,type:f},a)}}),mr=T({as:"button",memo:!0,useHook:gr});const _r=$(mr)`
  cursor: pointer;
  border: 2px solid var(--color-primary);
  background: transparent;
  color: var(--color-text);

  &:hover {
    background: rgba(125, 125, 125, 0.5);
  }

  &:active {
    background: rgba(125, 125, 125, 0.8);
  }

  &:focus-visible {
    outline: var(--focus-ring-width) solid var(--focus-ring-outer);
    outline-offset: var(--focus-ring-offset);
    box-shadow: 0 0 0 var(--focus-ring-offset) var(--focus-ring-inner);
  }

  &[disabled]:hover,
  &[disabled]:active {
    background: none;
    cursor: initial;
  }
`,Tr=$.select`
  border: none;
  transition: box-shadow 0.2s linear;
  background: transparent;
  box-shadow: var(--color-primary) 0px 1px;
  color: var(--color-text);
  max-width: 100%;
  width: 100%;

  &:focus-visible {
    outline: var(--focus-ring-width) solid var(--focus-ring-outer);
    outline-offset: var(--focus-ring-offset);
    box-shadow: 0 0 0 var(--focus-ring-offset) var(--focus-ring-inner);
  }
`;export{me as A,le as B,gr as C,_r as D,Er as E,Sr as I,Tr as S,Cr as T,_,He as a,Ue as b,rr as c,be as d,Or as e,P as f,G as g,ke as h,k as i,w as j,x as k,Le as l,Fe as m,W as n,T as o,Te as p,Q as q,Be as r,qe as s,ge as t,J as u,tr as v,je as w,V as x,xr as y,wr as z};
