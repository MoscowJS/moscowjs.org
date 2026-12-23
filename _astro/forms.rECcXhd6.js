import{r as e}from"./rolldown-runtime.BLXQ4ufn.js";import{t}from"./react.Dp0twPaS.js";import{n,r}from"./typography.CZtD_6lA.js";import{t as i}from"./jsx-runtime.D6-ELvFf.js";function a(e,t,n){return t in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}function o(e,t){var n=Object.keys(e);if(Object.getOwnPropertySymbols){var r=Object.getOwnPropertySymbols(e);t&&(r=r.filter(function(t){return Object.getOwnPropertyDescriptor(e,t).enumerable})),n.push.apply(n,r)}return n}function s(e){for(var t=1;t<arguments.length;t++){var n=arguments[t]==null?{}:arguments[t];t%2?o(Object(n),!0).forEach(function(t){a(e,t,n[t])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(n)):o(Object(n)).forEach(function(t){Object.defineProperty(e,t,Object.getOwnPropertyDescriptor(n,t))})}return e}function c(e,t){if(e==null)return{};for(var n={},r=Object.keys(e),i,a=0;a<r.length;a++)i=r[a],t.indexOf(i)>=0||(n[i]=e[i]);return n}function l(e,t){if(e){if(typeof e==`string`)return u(e,t);var n=Object.prototype.toString.call(e).slice(8,-1);if(n===`Object`&&e.constructor&&(n=e.constructor.name),n===`Map`||n===`Set`)return Array.from(e);if(n===`Arguments`||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n))return u(e,t)}}function u(e,t){(t==null||t>e.length)&&(t=e.length);for(var n=0,r=Array(t);n<t;n++)r[n]=e[n];return r}function d(e,t){var n;if(typeof Symbol>`u`||e[Symbol.iterator]==null){if(Array.isArray(e)||(n=l(e))||t&&e&&typeof e.length==`number`){n&&(e=n);var r=0;return function(){return r>=e.length?{done:!0}:{done:!1,value:e[r++]}}}throw TypeError(`Invalid attempt to iterate non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}return(n=e[Symbol.iterator]()).next.bind(n)}var f=e(t()),p=f.createContext({});function m(e,t,n){return t in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}function h(e,t){var n=Object.keys(e);if(Object.getOwnPropertySymbols){var r=Object.getOwnPropertySymbols(e);t&&(r=r.filter(function(t){return Object.getOwnPropertyDescriptor(e,t).enumerable})),n.push.apply(n,r)}return n}function g(e){for(var t=1;t<arguments.length;t++){var n=arguments[t]==null?{}:arguments[t];t%2?h(Object(n),!0).forEach(function(t){m(e,t,n[t])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(n)):h(Object(n)).forEach(function(t){Object.defineProperty(e,t,Object.getOwnPropertyDescriptor(n,t))})}return e}function _(e,t){if(e==null)return{};for(var n={},r=Object.keys(e),i,a=0;a<r.length;a++)i=r[a],t.indexOf(i)>=0||(n[i]=e[i]);return n}function v(e,t){if(e){if(typeof e==`string`)return y(e,t);var n=Object.prototype.toString.call(e).slice(8,-1);if(n===`Object`&&e.constructor&&(n=e.constructor.name),n===`Map`||n===`Set`)return Array.from(e);if(n===`Arguments`||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n))return y(e,t)}}function y(e,t){(t==null||t>e.length)&&(t=e.length);for(var n=0,r=Array(t);n<t;n++)r[n]=e[n];return r}function b(e,t){var n;if(typeof Symbol>`u`||e[Symbol.iterator]==null){if(Array.isArray(e)||(n=v(e))||t&&e&&typeof e.length==`number`){n&&(e=n);var r=0;return function(){return r>=e.length?{done:!0}:{done:!1,value:e[r++]}}}throw TypeError(`Invalid attempt to iterate non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}return(n=e[Symbol.iterator]()).next.bind(n)}var x=function(e,t,n){n===void 0&&(n=t.children);var r=f.useContext(p);if(r.useCreateElement)return r.useCreateElement(e,t,n);if(typeof e==`string`&&function(e){return typeof e==`function`}(n)){t.children;var i=_(t,[`children`]);return n(i)}return f.createElement(e,t,n)};function S(e,t,n){return t in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}function C(e,t){var n=Object.keys(e);if(Object.getOwnPropertySymbols){var r=Object.getOwnPropertySymbols(e);t&&(r=r.filter(function(t){return Object.getOwnPropertyDescriptor(e,t).enumerable})),n.push.apply(n,r)}return n}function w(e){for(var t=1;t<arguments.length;t++){var n=arguments[t]==null?{}:arguments[t];t%2?C(Object(n),!0).forEach(function(t){S(e,t,n[t])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(n)):C(Object(n)).forEach(function(t){Object.defineProperty(e,t,Object.getOwnPropertyDescriptor(n,t))})}return e}function T(e,t){if(e==null)return{};for(var n={},r=Object.keys(e),i,a=0;a<r.length;a++)i=r[a],t.indexOf(i)>=0||(n[i]=e[i]);return n}function E(e){return typeof e==`object`&&!!e}function D(e){if(!E(e))return!1;var t=Object.getPrototypeOf(e);return t==null||t.constructor?.toString()===Object.toString()}function O(e,t){for(var n=Object.keys(e),r={},i={},a=0,o=n;a<o.length;a++){var s=o[a];t.indexOf(s)>=0?r[s]=e[s]:i[s]=e[s]}return[r,i]}function k(e,t){if(t===void 0&&(t=[]),!D(e.state))return O(e,t);var n=O(e,[].concat(t,[`state`])),r=n[0],i=n[1],a=r.state,o=T(r,[`state`]);return[w(w({},a),o),i]}function A(e,t){if(e===t)return!0;if(!e||!t||typeof e!=`object`||typeof t!=`object`)return!1;var n=Object.keys(e),r=Object.keys(t),i=n.length;if(r.length!==i)return!1;for(var a=0,o=n;a<o.length;a++){var s=o[a];if(e[s]!==t[s])return!1}return!0}function ee(e){return e.name===`normalizePropsAreEqualInner`?e:function(t,n){return!D(t.state)||!D(n.state)?e(t,n):e(w(w({},t.state),t),w(w({},n.state),n))}}function j(e){var t=e.as,n=e.useHook,r=e.memo,i=e.propsAreEqual,a=i===void 0?n?.unstable_propsAreEqual:i,o=e.keys,s=o===void 0?n?.__keys||[]:o,c=e.useCreateElement,l=c===void 0?x:c,u=function(e,r){var i=e.as,a=i===void 0?t:i,o=_(e,[`as`]);if(n){var c=k(o,s),u=c[0],d=c[1],f=n(u,g({ref:r},d)),p=f.wrapElement,m=_(f,[`wrapElement`]),h=a.render?.__keys||a.__keys,v=h&&k(o,h)[0],y=l(a,v?g(g({},m),v):m);return p?p(y):y}return l(a,g({ref:r},o))};return u=function(e){return f.forwardRef(e)}(u),r&&(u=function(e,t){return f.memo(e,t)}(u,a&&ee(a))),u.__keys=s,u.unstable_propsAreEqual=ee(a||A),u}function te(e,t){f.useDebugValue(e);var n=f.useContext(p);return n[e]==null?t:n[e]}function ne(e,t,n){t===void 0&&(t={}),n===void 0&&(n={});var r=`use`+e+`Props`;f.useDebugValue(r);var i=te(r);return i?i(t,n):n}function re(e,t,n){t===void 0&&(t={}),n===void 0&&(n={});var r=`use`+e+`Options`;f.useDebugValue(r);var i=te(r);return i?g(g({},t),i(t,n)):t}function M(e){var t=function(e){return Array.isArray(e)?e:e===void 0?[]:[e]}(e.compose),n=function(n,r){if(e.useOptions&&(n=e.useOptions(n,r)),e.name&&(n=re(e.name,n,r)),e.compose)for(var i=b(t),a;!(a=i()).done;)n=a.value.__useOptions(n,r);return n},r=function(r,i,a){if(r===void 0&&(r={}),i===void 0&&(i={}),a===void 0&&(a=!1),a||(r=n(r,i)),e.useProps&&(i=e.useProps(r,i)),e.name&&(i=ne(e.name,r,i)),e.compose){if(e.useComposeOptions&&(r=e.useComposeOptions(r,i)),e.useComposeProps)i=e.useComposeProps(r,i);else for(var o=b(t),s;!(s=o()).done;)i=(0,s.value)(r,i,!0)}var c={},l=i||{};for(var u in l)l[u]!==void 0&&(c[u]=l[u]);return c};r.__useOptions=n;var i=t.reduce(function(e,t){return e.push.apply(e,t.__keys||[]),e},[]);return r.__keys=[].concat(i,e.useState?.__keys||[],e.keys||[]),r.unstable_propsAreEqual=e.propsAreEqual||t[0]?.unstable_propsAreEqual||A,r}function N(e,t){t===void 0&&(t=null),e&&(typeof e==`function`?e(t):e.current=t)}function P(e,t){return f.useMemo(function(){return e==null&&t==null?null:function(n){N(e,n),N(t,n)}},[e,t])}var ie=[`button`,`color`,`file`,`image`,`reset`,`submit`];function F(e){if(e.tagName===`BUTTON`)return!0;if(e.tagName===`INPUT`){var t=e;return ie.indexOf(t.type)!==-1}return!1}function I(e){return e?e.ownerDocument||e:document}var L;try{L=window}catch{}function R(e){return e&&I(e).defaultView||L}var z=function(){var e=R();return!!(e!==void 0&&e.document&&e.document.createElement)}(),B=z?f.useLayoutEffect:f.useEffect;function V(e){var t=f.useRef(e);return B(function(){t.current=e}),t}function H(e){return e.target===e.currentTarget}function U(e){var t=I(e).activeElement;return t!=null&&t.nodeName?t:null}function W(e,t){return e===t||e.contains(t)}function G(e){var t=U(e);if(!t)return!1;if(W(e,t))return!0;var n=t.getAttribute(`aria-activedescendant`);return n?n===e.id||!!e.querySelector(`#`+n):!1}function K(e){return!W(e.currentTarget,e.target)}function q(e){return z?window.navigator.userAgent.indexOf(e)!==-1:!1}function ae(e,t){return`matches`in e?e.matches(t):`msMatchesSelector`in e?e.msMatchesSelector(t):e.webkitMatchesSelector(t)}var oe=`input:not([type='hidden']):not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], button:not([disabled]), [tabindex], iframe, object, embed, area[href], audio[controls], video[controls], [contenteditable]:not([contenteditable='false'])`;function se(e){return ae(e,oe)&&function(e){var t=e;return t.offsetWidth>0||t.offsetHeight>0||e.getClientRects().length>0}(e)}function J(e){return se(e)&&!function(e){return parseInt(e.getAttribute(`tabindex`)||`0`,10)<0}(e)}function ce(e,t){var n=Array.from(e.querySelectorAll(oe)),r=n.filter(J);return J(e)&&r.unshift(e),!r.length&&t?n:r}function le(e,t){return ce(e,t)[0]||null}function ue(e,t){var n=ce(e,t);return n[n.length-1]||null}var Y=M({name:`Role`,keys:[`unstable_system`],propsAreEqual:function(e,t){var n=e.unstable_system,r=c(e,[`unstable_system`]),i=t.unstable_system,a=c(t,[`unstable_system`]);return n!==i&&!A(n,i)?!1:A(r,a)}});j({as:`div`,useHook:Y});var de=[`disabled`,`focusable`],et=q(`Mac`)&&!q(`Chrome`)&&(q(`Safari`)||q(`Firefox`));function tt(e){!G(e)&&se(e)&&e.focus()}function X(e,t){return f.useCallback(function(n){var r;(r=e.current)==null||r.call(e,n),n.defaultPrevented||t&&(n.stopPropagation(),n.preventDefault())},[e,t])}var Z=M({name:`Tabbable`,compose:Y,keys:de,useOptions:function(e,t){return s({disabled:t.disabled},e)},useProps:function(e,t){var n=t.ref,r=t.tabIndex,i=t.onClickCapture,a=t.onMouseDownCapture,o=t.onMouseDown,l=t.onKeyPressCapture,u=t.style,d=c(t,[`ref`,`tabIndex`,`onClickCapture`,`onMouseDownCapture`,`onMouseDown`,`onKeyPressCapture`,`style`]),p=f.useRef(null),m=V(i),h=V(a),g=V(o),_=V(l),v=!!e.disabled&&!e.focusable,y=f.useState(!0),b=y[0],x=y[1],S=f.useState(!0),C=S[0],w=S[1],T=e.disabled?s({pointerEvents:`none`},u):u;B(function(){var e=p.current;e&&(function(e){return[`BUTTON`,`INPUT`,`SELECT`,`TEXTAREA`,`A`].includes(e.tagName)}(e)||x(!1),function(e){return[`BUTTON`,`INPUT`,`SELECT`,`TEXTAREA`].includes(e.tagName)}(e)||w(!1))},[]);var E=X(m,e.disabled),D=X(h,e.disabled),O=X(_,e.disabled),k=f.useCallback(function(e){var t;(t=g.current)==null||t.call(g,e);var n=e.currentTarget;if(!e.defaultPrevented&&et&&!K(e)&&F(n)){var r=requestAnimationFrame(function(){n.removeEventListener(`mouseup`,i,!0),tt(n)}),i=function(){cancelAnimationFrame(r),tt(n)};n.addEventListener(`mouseup`,i,{once:!0,capture:!0})}},[]);return s({ref:P(p,n),style:T,tabIndex:function(e,t,n,r){return e?t&&!n?-1:void 0:t?r:r||0}(v,b,C,r),disabled:v&&C?!0:void 0,"aria-disabled":e.disabled?!0:void 0,onClickCapture:E,onMouseDownCapture:D,onMouseDown:k,onKeyPressCapture:O},d)}});j({as:`div`,useHook:Z});var Q=M({name:`Clickable`,compose:Z,keys:[`unstable_clickOnEnter`,`unstable_clickOnSpace`],useOptions:function(e){var t=e.unstable_clickOnEnter,n=t===void 0||t,r=e.unstable_clickOnSpace,i=r===void 0||r,a=c(e,[`unstable_clickOnEnter`,`unstable_clickOnSpace`]);return s({unstable_clickOnEnter:n,unstable_clickOnSpace:i},a)},useProps:function(e,t){var n=t.onKeyDown,r=t.onKeyUp,i=c(t,[`onKeyDown`,`onKeyUp`]),a=f.useState(!1),o=a[0],l=a[1],u=V(n),d=V(r),p=f.useCallback(function(t){var n;if((n=u.current)==null||n.call(u,t),!t.defaultPrevented&&!e.disabled&&!t.metaKey&&H(t)){var r=e.unstable_clickOnEnter&&t.key===`Enter`,i=e.unstable_clickOnSpace&&t.key===` `;if(r||i){if(function(e){var t=e.currentTarget;return e.isTrusted?F(t)||t.tagName===`INPUT`||t.tagName===`TEXTAREA`||t.tagName===`A`||t.tagName===`SELECT`:!1}(t))return;t.preventDefault(),r?t.currentTarget.click():i&&l(!0)}}},[e.disabled,e.unstable_clickOnEnter,e.unstable_clickOnSpace]),m=f.useCallback(function(t){var n;if((n=d.current)==null||n.call(d,t),!t.defaultPrevented&&!e.disabled&&!t.metaKey){var r=e.unstable_clickOnSpace&&t.key===` `;o&&r&&(l(!1),t.currentTarget.click())}},[e.disabled,e.unstable_clickOnSpace,o]);return s({"data-active":o||void 0,onKeyDown:p,onKeyUp:m},i)}});j({as:`button`,memo:!0,useHook:Q});function nt(e,t,n){if(typeof Event==`function`)return new Event(t,n);var r=I(e).createEvent(`Event`);return r.initEvent(t,n?.bubbles,n?.cancelable),r}function rt(e,t){return t===-1?e:[].concat(e.slice(0,t),e.slice(t+1))}function it(e){return e.checked===void 0?e.value===void 0?!!e.state:(Array.isArray(e.state)?e.state:[]).indexOf(e.value)!==-1:e.checked}var at=j({as:`input`,memo:!0,useHook:M({name:`Checkbox`,compose:Q,keys:[`state`,`setState`,`value`,`checked`],useOptions:function(e,t){var n=t.value,r=t.checked,i=e.unstable_clickOnEnter,a=i!==void 0&&i,o=c(e,[`unstable_clickOnEnter`]);return s({unstable_clickOnEnter:a,value:n,checked:it(s({checked:r},o))},o)},useProps:function(e,t){var n=t.ref,r=t.onChange,i=t.onClick,a=c(t,[`ref`,`onChange`,`onClick`]),o=f.useRef(null),l=f.useState(!0),u=l[0],d=l[1],p=V(r),m=V(i);f.useEffect(function(){var e=o.current;e&&(e.tagName!==`INPUT`||e.type!==`checkbox`)&&d(!1)},[]),function(e,t){f.useEffect(function(){var n=e.current;n&&(t.state===`indeterminate`?n.indeterminate=!0:n.indeterminate&&=!1)},[t.state,e])}(o,e);var h=f.useCallback(function(t){var n=t.currentTarget;if(e.disabled)t.stopPropagation(),t.preventDefault();else if(p.current&&(u||(n.checked=!n.checked),p.current(t)),e.setState){if(e.value===void 0)e.setState(!e.checked);else{var r=Array.isArray(e.state)?e.state:[],i=r.indexOf(e.value);i===-1?e.setState([].concat(r,[e.value])):e.setState(rt(r,i))}}},[e.disabled,u,e.setState,e.value,e.checked,e.state]),g=f.useCallback(function(e){var t;(t=m.current)==null||t.call(m,e),e.defaultPrevented||u||function(e,t){var n=nt(e,`change`);Object.defineProperties(n,{type:{value:`change`},target:{value:e},currentTarget:{value:e}}),t?.(n)}(e.currentTarget,h)},[u,h]);return s({ref:P(o,n),role:u?void 0:`checkbox`,type:u?`checkbox`:void 0,value:u?e.value:void 0,checked:e.checked,"aria-checked":e.state===`indeterminate`?`mixed`:e.checked,onChange:h,onClick:g},a)}})}),$=i(),ot=r.span`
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
    width: ${n(1.6)};
    height: ${n(1)};
    transition:
      background-color 0.3s ease,
      border-color 0.3s ease;
    border-radius: ${n(.5)};
    border: ${n(.1)} solid var(--color-text);
    background-color: #767676;
    position: relative;

    &:after {
      content: '';
      top: 0px;
      bottom: 0px;
      margin: auto;
      width: ${n(.8)};
      height: ${n(.8)};
      transition: all 0.3s ease;
      border-radius: ${n(.4)};
      background-color: var(--color-background);
      background-size: ${n(.6)} ${n(.6)};
      background-position: center;
      background-repeat: no-repeat;
      background-image: ${({$imageOff:e})=>e?`url(${e})`:`none`};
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
      transform: translateX(${n(.6)});
      background-image: ${({$imageOn:e})=>e?`url(${e})`:`none`};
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
`,st=({children:e,imageOn:t,imageOff:n,className:r,...i})=>{let a=!!e;return $.jsxs(ot,{as:a?`label`:void 0,className:r,$imageOn:t,$imageOff:n,children:[$.jsx(at,{className:`checkbox-toggle-input`,...i}),$.jsx(`span`,{className:`checkbox-toggle-faux`,"aria-hidden":`true`}),a&&$.jsx(`span`,{className:`checkbox-toggle-label`,children:e})]})},ct=j({as:`input`,memo:!0,useHook:M({name:`Input`,compose:Z,keys:[]})}),lt=r(ct)`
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
`,ut=r.textarea`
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
`,dt=({onChange:e,rows:t=1,autosize:n,value:r,defaultValue:i,...a})=>{let o=f.useRef(null),[s,c]=f.useState(null);f.useEffect(()=>{o?.current&&c((o.current?.scrollHeight-4)/t)},[o,o.current]);let l=f.useCallback(r=>{if(e&&e(r),!n)return;r.target.rows=t;let i=~~(r.target.scrollHeight/s);r.target.rows=i},[e,s]);return $.jsx(ct,{...a,onChange:l,children:e=>$.jsx(ut,{...e,ref:o,rows:t,value:r,defaultValue:i})})},en=M({name:`Button`,compose:Q,keys:[],useProps:function(e,t){var n=t.ref,r=c(t,[`ref`]),i=f.useRef(null),a=f.useState(void 0),o=a[0],l=a[1],u=f.useState(`button`),d=u[0],p=u[1];return f.useEffect(function(){var e=i.current;e&&(F(e)||(e.tagName!==`A`&&l(`button`),p(void 0)))},[]),s({ref:P(i,n),role:o,type:d},r)}}),tn=j({as:`button`,memo:!0,useHook:en}),nn=r(tn)`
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
`,rn=r.select`
  border: none;
  transition: box-shadow 0.2s linear;
  background: transparent;
  box-shadow: var(--color-primary) 0px 1px;
  color: var(--color-text);
  max-width: 100%;
  width: 100%;

  option {
    background-color: var(--color-background);
    color: var(--color-text);
  }

  &:focus-visible {
    outline: var(--focus-ring-width) solid var(--focus-ring-outer);
    outline-offset: var(--focus-ring-offset);
    box-shadow: 0 0 0 var(--focus-ring-offset) var(--focus-ring-inner);
  }
`;export{E as A,z as C,P as D,F as E,c as F,x as M,d as N,M as O,s as P,B as S,I as T,G as _,lt as a,H as b,nt as c,Y as d,le as f,K as g,ae as h,dt as i,w as j,j as k,Q as l,J as m,nn as n,st as o,ue as p,en as r,rt as s,rn as t,Z as u,W as v,R as w,V as x,U as y};