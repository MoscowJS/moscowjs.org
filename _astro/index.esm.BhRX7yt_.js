import{r as l}from"./index.AhvsEEQD.js";/*! *****************************************************************************
Copyright (c) Microsoft Corporation. All rights reserved.
Licensed under the Apache License, Version 2.0 (the "License"); you may not use
this file except in compliance with the License. You may obtain a copy of the
License at http://www.apache.org/licenses/LICENSE-2.0

THIS CODE IS PROVIDED ON AN *AS IS* BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
KIND, EITHER EXPRESS OR IMPLIED, INCLUDING WITHOUT LIMITATION ANY IMPLIED
WARRANTIES OR CONDITIONS OF TITLE, FITNESS FOR A PARTICULAR PURPOSE,
MERCHANTABLITY OR NON-INFRINGEMENT.

See the Apache Version 2.0 License for specific language governing permissions
and limitations under the License.
***************************************************************************** */var f=function(){return f=Object.assign||function(e){for(var u,n=1,a=arguments.length;n<a;n++){u=arguments[n];for(var t in u)Object.prototype.hasOwnProperty.call(u,t)&&(e[t]=u[t])}return e},f.apply(this,arguments)},v=function(r){return{loading:r==null,value:r}},d=function(){return function(r,e){switch(e.type){case"error":return f({},r,{error:e.error,loading:!1,value:void 0});case"reset":return v(e.defaultValue);case"value":return f({},r,{error:void 0,loading:!1,value:e.value});default:return r}}},c=(function(r){var e=r?r():void 0,u=l.useReducer(d(),v(e)),n=u[0],a=u[1],t=function(){var o=r?r():void 0;a({type:"reset",defaultValue:o})},i=function(o){a({type:"error",error:o})},s=function(o){a({type:"value",value:o})};return l.useMemo(function(){return{error:n.error,loading:n.loading,reset:t,setError:i,setValue:s,value:n.value}},[n.error,n.loading,t,i,s,n.value])}),p=(function(r){var e=c(function(){return r.currentUser}),u=e.error,n=e.loading,a=e.setError,t=e.setValue,i=e.value;l.useEffect(function(){var o=r.onAuthStateChanged(t,a);return function(){o()}},[r]);var s=[i,n,u];return l.useMemo(function(){return s},s)});export{p as u};
