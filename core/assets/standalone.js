/* Third-party license notices
react 19.3.1
MIT License

Copyright (c) Meta Platforms, Inc. and affiliates.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


react-dom 19.3.1
MIT License

Copyright (c) Meta Platforms, Inc. and affiliates.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


scheduler 0.28.0
MIT License

Copyright (c) Meta Platforms, Inc. and affiliates.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

*/
"use strict";(()=>{var Z4=Object.create;var Ig=Object.defineProperty;var Q4=Object.getOwnPropertyDescriptor;var P4=Object.getOwnPropertyNames;var W4=Object.getPrototypeOf,J4=Object.prototype.hasOwnProperty;var Ia=(e,t)=>()=>{try{return t||e((t={exports:{}}).exports,t),t.exports}catch(n){throw t=0,n}};var eA=(e,t,n,a)=>{if(t&&typeof t=="object"||typeof t=="function")for(let r of P4(t))!J4.call(e,r)&&r!==n&&Ig(e,r,{get:()=>t[r],enumerable:!(a=Q4(t,r))||a.enumerable});return e};var S=(e,t,n)=>(n=e!=null?Z4(W4(e)):{},eA(t||!e||!e.__esModule?Ig(n,"default",{value:e,enumerable:!0}):n,e));var ex=Ia(ee=>{"use strict";/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var jp=Symbol.for("react.transitional.element"),tA=Symbol.for("react.portal"),nA=Symbol.for("react.fragment"),aA=Symbol.for("react.strict_mode"),rA=Symbol.for("react.profiler"),oA=Symbol.for("react.consumer"),iA=Symbol.for("react.context"),lA=Symbol.for("react.forward_ref"),sA=Symbol.for("react.suspense"),uA=Symbol.for("react.memo"),Vg=Symbol.for("react.lazy"),cA=Symbol.for("react.activity"),dA=Symbol.for("react.view_transition"),Yg=Symbol.iterator;function pA(e){return e===null||typeof e!="object"?null:(e=Yg&&e[Yg]||e["@@iterator"],typeof e=="function"?e:null)}var Kg={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},Fg=Object.assign,Zg={};function $i(e,t,n){this.props=e,this.context=t,this.refs=Zg,this.updater=n||Kg}$i.prototype.isReactComponent={};$i.prototype.setState=function(e,t){if(typeof e!="object"&&typeof e!="function"&&e!=null)throw Error("takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,e,t,"setState")};$i.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,"forceUpdate")};function Qg(){}Qg.prototype=$i.prototype;function Ip(e,t,n){this.props=e,this.context=t,this.refs=Zg,this.updater=n||Kg}var Yp=Ip.prototype=new Qg;Yp.constructor=Ip;Fg(Yp,$i.prototype);Yp.isPureReactComponent=!0;var Gg=Array.isArray;function Up(){}var _e={H:null,A:null,T:null,S:null},Pg=Object.prototype.hasOwnProperty;function Gp(e,t,n){var a=n.ref;return{$$typeof:jp,type:e,key:t,ref:a!==void 0?a:null,props:n}}function hA(e,t){return Gp(e.type,t,e.props)}function Xp(e){return typeof e=="object"&&e!==null&&e.$$typeof===jp}function fA(e){var t={"=":"=0",":":"=2"};return"$"+e.replace(/[=:]/g,function(n){return t[n]})}var Xg=/\/+/g;function $p(e,t){return typeof e=="object"&&e!==null&&e.key!=null?fA(""+e.key):t.toString(36)}function bA(e){switch(e.status){case"fulfilled":return e.value;case"rejected":throw e.reason;default:switch(typeof e.status=="string"?e.then(Up,Up):(e.status="pending",e.then(function(t){e.status==="pending"&&(e.status="fulfilled",e.value=t)},function(t){e.status==="pending"&&(e.status="rejected",e.reason=t)})),e.status){case"fulfilled":return e.value;case"rejected":throw e.reason}}throw e}function Hi(e,t,n,a,r){var o=typeof e;(o==="undefined"||o==="boolean")&&(e=null);var i=!1;if(e===null)i=!0;else switch(o){case"bigint":case"string":case"number":i=!0;break;case"object":switch(e.$$typeof){case jp:case tA:i=!0;break;case Vg:return i=e._init,Hi(i(e._payload),t,n,a,r)}}if(i)return r=r(e),i=a===""?"."+$p(e,0):a,Gg(r)?(n="",i!=null&&(n=i.replace(Xg,"$&/")+"/"),Hi(r,t,n,"",function(u){return u})):r!=null&&(Xp(r)&&(r=hA(r,n+(r.key==null||e&&e.key===r.key?"":(""+r.key).replace(Xg,"$&/")+"/")+i)),t.push(r)),1;i=0;var l=a===""?".":a+":";if(Gg(e))for(var s=0;s<e.length;s++)a=e[s],o=l+$p(a,s),i+=Hi(a,t,n,o,r);else if(s=pA(e),typeof s=="function")for(e=s.call(e),s=0;!(a=e.next()).done;)a=a.value,o=l+$p(a,s++),i+=Hi(a,t,n,o,r);else if(o==="object"){if(typeof e.then=="function")return Hi(bA(e),t,n,a,r);throw t=String(e),Error("Objects are not valid as a React child (found: "+(t==="[object Object]"?"object with keys {"+Object.keys(e).join(", ")+"}":t)+"). If you meant to render a collection of children, use an array instead.")}return i}function Du(e,t,n){if(e==null)return e;var a=[],r=0;return Hi(e,a,"","",function(o){return t.call(n,o,r++)}),a}function mA(e){if(e._status===-1){var t=e._result,n=t();n.then(function(a){(e._status===0||e._status===-1)&&(e._status=1,e._result=a,n.status===void 0&&(n.status="fulfilled",n.value=a))},function(a){(e._status===0||e._status===-1)&&(e._status=2,e._result=a,n.status===void 0&&(n.status="rejected",n.reason=a))}),e._status===-1&&(e._status=0,e._result=n)}if(e._status===1)return e._result.default;throw e._result}var qg=typeof reportError=="function"?reportError:function(e){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var t=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof e=="object"&&e!==null&&typeof e.message=="string"?String(e.message):String(e),error:e});if(!window.dispatchEvent(t))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",e);return}console.error(e)};function Wg(e){var t=_e.T,n={};n.types=t!==null?t.types:null,_e.T=n;try{var a=e(),r=_e.S;r!==null&&r(n,a),typeof a=="object"&&a!==null&&typeof a.then=="function"&&a.then(Up,qg)}catch(o){qg(o)}finally{t!==null&&n.types!==null&&(t.types=n.types),_e.T=t}}function Jg(e){var t=_e.T;if(t!==null){var n=t.types;n===null?t.types=[e]:n.indexOf(e)===-1&&n.push(e)}else Wg(Jg.bind(null,e))}var gA={map:Du,forEach:function(e,t,n){Du(e,function(){t.apply(this,arguments)},n)},count:function(e){var t=0;return Du(e,function(){t++}),t},toArray:function(e){return Du(e,function(t){return t})||[]},only:function(e){if(!Xp(e))throw Error("React.Children.only expected to receive a single React element child.");return e}};ee.Activity=cA;ee.Children=gA;ee.Component=$i;ee.Fragment=nA;ee.Profiler=rA;ee.PureComponent=Ip;ee.StrictMode=aA;ee.Suspense=sA;ee.ViewTransition=dA;ee.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=_e;ee.__COMPILER_RUNTIME={__proto__:null,c:function(e){return _e.H.useMemoCache(e)}};ee.addTransitionType=Jg;ee.cache=function(e){return function(){return e.apply(null,arguments)}};ee.cacheSignal=function(){return null};ee.cloneElement=function(e,t,n){if(e==null)throw Error("The argument must be a React element, but you passed "+e+".");var a=Fg({},e.props),r=e.key;if(t!=null)for(o in t.key!==void 0&&(r=""+t.key),t)!Pg.call(t,o)||o==="key"||o==="__self"||o==="__source"||o==="ref"&&t.ref===void 0||(a[o]=t[o]);var o=arguments.length-2;if(o===1)a.children=n;else if(1<o){for(var i=Array(o),l=0;l<o;l++)i[l]=arguments[l+2];a.children=i}return Gp(e.type,r,a)};ee.createContext=function(e){return e={$$typeof:iA,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null},e.Provider=e,e.Consumer={$$typeof:oA,_context:e},e};ee.createElement=function(e,t,n){var a,r={},o=null;if(t!=null)for(a in t.key!==void 0&&(o=""+t.key),t)Pg.call(t,a)&&a!=="key"&&a!=="__self"&&a!=="__source"&&(r[a]=t[a]);var i=arguments.length-2;if(i===1)r.children=n;else if(1<i){for(var l=Array(i),s=0;s<i;s++)l[s]=arguments[s+2];r.children=l}if(e&&e.defaultProps)for(a in i=e.defaultProps,i)r[a]===void 0&&(r[a]=i[a]);return Gp(e,o,r)};ee.createRef=function(){return{current:null}};ee.forwardRef=function(e){return{$$typeof:lA,render:e}};ee.isValidElement=Xp;ee.lazy=function(e){return{$$typeof:Vg,_payload:{_status:-1,_result:e},_init:mA}};ee.memo=function(e,t){return{$$typeof:uA,type:e,compare:t===void 0?null:t}};ee.startTransition=Wg;ee.unstable_useCacheRefresh=function(){return _e.H.useCacheRefresh()};ee.use=function(e){return _e.H.use(e)};ee.useActionState=function(e,t,n){return _e.H.useActionState(e,t,n)};ee.useCallback=function(e,t){return _e.H.useCallback(e,t)};ee.useContext=function(e){return _e.H.useContext(e)};ee.useDebugValue=function(){};ee.useDeferredValue=function(e,t){return _e.H.useDeferredValue(e,t)};ee.useEffect=function(e,t){return _e.H.useEffect(e,t)};ee.useEffectEvent=function(e){return _e.H.useEffectEvent(e)};ee.useId=function(){return _e.H.useId()};ee.useImperativeHandle=function(e,t,n){return _e.H.useImperativeHandle(e,t,n)};ee.useInsertionEffect=function(e,t){return _e.H.useInsertionEffect(e,t)};ee.useLayoutEffect=function(e,t){return _e.H.useLayoutEffect(e,t)};ee.useMemo=function(e,t){return _e.H.useMemo(e,t)};ee.useOptimistic=function(e,t){return _e.H.useOptimistic(e,t)};ee.useReducer=function(e,t,n){return _e.H.useReducer(e,t,n)};ee.useRef=function(e){return _e.H.useRef(e)};ee.useState=function(e){return _e.H.useState(e)};ee.useSyncExternalStore=function(e,t,n){return _e.H.useSyncExternalStore(e,t,n)};ee.useTransition=function(){return _e.H.useTransition()};ee.version="19.3.1"});var j=Ia((W_,tx)=>{"use strict";tx.exports=ex()});var dx=Ia(Ie=>{"use strict";/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */function Fp(e,t){var n=e.length;e.push(t);e:for(;0<n;){var a=n-1>>>1,r=e[a];if(0<Hu(r,t))e[a]=t,e[n]=r,n=a;else break e}}function Ya(e){return e.length===0?null:e[0]}function Uu(e){if(e.length===0)return null;var t=e[0],n=e.pop();if(n!==t){e[0]=n;e:for(var a=0,r=e.length,o=r>>>1;a<o;){var i=2*(a+1)-1,l=e[i],s=i+1,u=e[s];if(0>Hu(l,n))s<r&&0>Hu(u,l)?(e[a]=u,e[s]=n,a=s):(e[a]=l,e[i]=n,a=i);else if(s<r&&0>Hu(u,n))e[a]=u,e[s]=n,a=s;else break e}}return t}function Hu(e,t){var n=e.sortIndex-t.sortIndex;return n!==0?n:e.id-t.id}Ie.unstable_now=void 0;typeof performance=="object"&&typeof performance.now=="function"?(nx=performance,Ie.unstable_now=function(){return nx.now()}):(qp=Date,ax=qp.now(),Ie.unstable_now=function(){return qp.now()-ax});var nx,qp,ax,gr=[],Xr=[],xA=1,Wn=null,Zt=3,Zp=!1,ts=!1,ns=!1,Qp=!1,ix=typeof setTimeout=="function"?setTimeout:null,lx=typeof clearTimeout=="function"?clearTimeout:null,rx=typeof setImmediate<"u"?setImmediate:null;function $u(e){for(var t=Ya(Xr);t!==null;){if(t.callback===null)Uu(Xr);else if(t.startTime<=e)Uu(Xr),t.sortIndex=t.expirationTime,Fp(gr,t);else break;t=Ya(Xr)}}function Pp(e){if(ns=!1,$u(e),!ts)if(Ya(gr)!==null)ts=!0,ji||(ji=!0,Ui());else{var t=Ya(Xr);t!==null&&Wp(Pp,t.startTime-e)}}var ji=!1,as=-1,sx=5,ux=-1;function cx(){return Qp?!0:!(Ie.unstable_now()-ux<sx)}function Vp(){if(Qp=!1,ji){var e=Ie.unstable_now();ux=e;var t=!0;try{e:{ts=!1,ns&&(ns=!1,lx(as),as=-1),Zp=!0;var n=Zt;try{t:{for($u(e),Wn=Ya(gr);Wn!==null&&!(Wn.expirationTime>e&&cx());){var a=Wn.callback;if(typeof a=="function"){Wn.callback=null,Zt=Wn.priorityLevel;var r=a(Wn.expirationTime<=e);if(e=Ie.unstable_now(),typeof r=="function"){Wn.callback=r,$u(e),t=!0;break t}Wn===Ya(gr)&&Uu(gr),$u(e)}else Uu(gr);Wn=Ya(gr)}if(Wn!==null)t=!0;else{var o=Ya(Xr);o!==null&&Wp(Pp,o.startTime-e),t=!1}}break e}finally{Wn=null,Zt=n,Zp=!1}t=void 0}}finally{t?Ui():ji=!1}}}var Ui;typeof rx=="function"?Ui=function(){rx(Vp)}:typeof MessageChannel<"u"?(Kp=new MessageChannel,ox=Kp.port2,Kp.port1.onmessage=Vp,Ui=function(){ox.postMessage(null)}):Ui=function(){ix(Vp,0)};var Kp,ox;function Wp(e,t){as=ix(function(){e(Ie.unstable_now())},t)}Ie.unstable_IdlePriority=5;Ie.unstable_ImmediatePriority=1;Ie.unstable_LowPriority=4;Ie.unstable_NormalPriority=3;Ie.unstable_Profiling=null;Ie.unstable_UserBlockingPriority=2;Ie.unstable_cancelCallback=function(e){e.callback=null};Ie.unstable_forceFrameRate=function(e){0>e||125<e?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):sx=0<e?Math.floor(1e3/e):5};Ie.unstable_getCurrentPriorityLevel=function(){return Zt};Ie.unstable_next=function(e){switch(Zt){case 1:case 2:case 3:var t=3;break;default:t=Zt}var n=Zt;Zt=t;try{return e()}finally{Zt=n}};Ie.unstable_requestPaint=function(){Qp=!0};Ie.unstable_runWithPriority=function(e,t){switch(e){case 1:case 2:case 3:case 4:case 5:break;default:e=3}var n=Zt;Zt=e;try{return t()}finally{Zt=n}};Ie.unstable_scheduleCallback=function(e,t,n){var a=Ie.unstable_now();switch(typeof n=="object"&&n!==null?(n=n.delay,n=typeof n=="number"&&0<n?a+n:a):n=a,e){case 1:var r=-1;break;case 2:r=250;break;case 5:r=1073741823;break;case 4:r=1e4;break;default:r=5e3}return r=n+r,e={id:xA++,callback:t,priorityLevel:e,startTime:n,expirationTime:r,sortIndex:-1},n>a?(e.sortIndex=n,Fp(Xr,e),Ya(gr)===null&&e===Ya(Xr)&&(ns?(lx(as),as=-1):ns=!0,Wp(Pp,n-a))):(e.sortIndex=r,Fp(gr,e),ts||Zp||(ts=!0,ji||(ji=!0,Ui()))),e};Ie.unstable_shouldYield=cx;Ie.unstable_wrapCallback=function(e){var t=Zt;return function(){var n=Zt;Zt=t;try{return e.apply(this,arguments)}finally{Zt=n}}}});var hx=Ia((eL,px)=>{"use strict";px.exports=dx()});var mx=Ia(Qt=>{"use strict";/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var yA=j();function bx(e){var t="https://react.dev/errors/"+e;if(1<arguments.length){t+="?args[]="+encodeURIComponent(arguments[1]);for(var n=2;n<arguments.length;n++)t+="&args[]="+encodeURIComponent(arguments[n])}return"Minified React error #"+e+"; visit "+t+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function qr(){}var un={d:{f:qr,r:function(){throw Error(bx(522))},D:qr,C:qr,L:qr,m:qr,X:qr,S:qr,M:qr},p:0,findDOMNode:null},vA=Symbol.for("react.portal"),wA=Symbol.for("react.recoverable"),fx=Symbol.for("react.optimistic_key");function kA(e,t,n){var a=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:vA,key:a==null?null:a===fx?fx:""+a,children:e,containerInfo:t,implementation:n}}var rs=yA.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;function ju(e,t){if(e==="font")return"";if(typeof t=="string")return t==="use-credentials"?t:""}Qt.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=un;Qt.browser=function(e){return{$$typeof:wA,_reason:e}};Qt.createPortal=function(e,t){var n=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!t||t.nodeType!==1&&t.nodeType!==9&&t.nodeType!==11)throw Error(bx(299));return kA(e,t,null,n)};Qt.flushSync=function(e){var t=rs.T,n=un.p;try{if(rs.T=null,un.p=2,e)return e()}finally{rs.T=t,un.p=n,un.d.f()}};Qt.preconnect=function(e,t){typeof e=="string"&&(t?(t=t.crossOrigin,t=typeof t=="string"?t==="use-credentials"?t:"":void 0):t=null,un.d.C(e,t))};Qt.prefetchDNS=function(e){typeof e=="string"&&un.d.D(e)};Qt.preinit=function(e,t){if(typeof e=="string"&&t&&typeof t.as=="string"){var n=t.as,a=ju(n,t.crossOrigin),r=typeof t.integrity=="string"?t.integrity:void 0,o=typeof t.fetchPriority=="string"?t.fetchPriority:void 0;n==="style"?un.d.S(e,typeof t.precedence=="string"?t.precedence:void 0,{crossOrigin:a,integrity:r,fetchPriority:o}):n==="script"&&un.d.X(e,{crossOrigin:a,integrity:r,fetchPriority:o,nonce:typeof t.nonce=="string"?t.nonce:void 0})}};Qt.preinitModule=function(e,t){if(typeof e=="string")if(typeof t=="object"&&t!==null){if(t.as==null||t.as==="script"){var n=ju(t.as,t.crossOrigin);un.d.M(e,{crossOrigin:n,integrity:typeof t.integrity=="string"?t.integrity:void 0,nonce:typeof t.nonce=="string"?t.nonce:void 0,fetchPriority:typeof t.fetchPriority=="string"?t.fetchPriority:void 0})}}else t==null&&un.d.M(e)};Qt.preload=function(e,t){if(typeof e=="string"&&typeof t=="object"&&t!==null&&typeof t.as=="string"){var n=t.as,a=ju(n,t.crossOrigin);un.d.L(e,n,{crossOrigin:a,integrity:typeof t.integrity=="string"?t.integrity:void 0,nonce:typeof t.nonce=="string"?t.nonce:void 0,type:typeof t.type=="string"?t.type:void 0,fetchPriority:typeof t.fetchPriority=="string"?t.fetchPriority:void 0,referrerPolicy:typeof t.referrerPolicy=="string"?t.referrerPolicy:void 0,imageSrcSet:typeof t.imageSrcSet=="string"?t.imageSrcSet:void 0,imageSizes:typeof t.imageSizes=="string"?t.imageSizes:void 0,media:typeof t.media=="string"?t.media:void 0})}};Qt.preloadModule=function(e,t){if(typeof e=="string")if(t){var n=ju(t.as,t.crossOrigin);un.d.m(e,{as:typeof t.as=="string"&&t.as!=="script"?t.as:void 0,crossOrigin:n,integrity:typeof t.integrity=="string"?t.integrity:void 0,nonce:typeof t.nonce=="string"?t.nonce:void 0,fetchPriority:typeof t.fetchPriority=="string"?t.fetchPriority:void 0})}else un.d.m(e)};Qt.requestFormReset=function(e){un.d.r(e)};Qt.unstable_batchedUpdates=function(e,t){return e(t)};Qt.useFormState=function(e,t,n){return rs.H.useFormState(e,t,n)};Qt.useFormStatus=function(){return rs.H.useHostTransitionStatus()};Qt.version="19.3.1"});var yx=Ia((nL,xx)=>{"use strict";function gx(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(gx)}catch(e){console.error(e)}}gx(),xx.exports=mx()});var ow=Ia(wd=>{"use strict";/**
 * @license React
 * react-dom-client.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var xt=hx(),r0=j(),SA=yx();function z(e){var t="https://react.dev/errors/"+e;if(1<arguments.length){t+="?args[]="+encodeURIComponent(arguments[1]);for(var n=2;n<arguments.length;n++)t+="&args[]="+encodeURIComponent(arguments[n])}return"Minified React error #"+e+"; visit "+t+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function o0(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function qs(e){for(var t=e,n=t;n&&!n.alternate;)t=n,(t.flags&4098)!==0&&(e=t.return),n=t.return;for(;t.return;)t=t.return;return t.tag===3?e:null}function i0(e){if(e.tag===13){var t=e.memoizedState;if(t===null&&(e=e.alternate,e!==null&&(t=e.memoizedState)),t!==null)return t.dehydrated}return null}function l0(e){if(e.tag===31){var t=e.memoizedState;if(t===null&&(e=e.alternate,e!==null&&(t=e.memoizedState)),t!==null)return t.dehydrated}return null}function vx(e){if(qs(e)!==e)throw Error(z(188))}function TA(e){var t=e.alternate;if(!t){if(t=qs(e),t===null)throw Error(z(188));return t!==e?null:e}for(var n=e,a=t;;){var r=n.return;if(r===null)break;var o=r.alternate;if(o===null){if(a=r.return,a!==null){n=a;continue}break}if(r.child===o.child){for(o=r.child;o;){if(o===n)return vx(r),e;if(o===a)return vx(r),t;o=o.sibling}throw Error(z(188))}if(n.return!==a.return)n=r,a=o;else{for(var i=!1,l=r.child;l;){if(l===n){i=!0,n=r,a=o;break}if(l===a){i=!0,a=r,n=o;break}l=l.sibling}if(!i){for(l=o.child;l;){if(l===n){i=!0,n=o,a=r;break}if(l===a){i=!0,a=o,n=r;break}l=l.sibling}if(!i)throw Error(z(189))}}if(n.alternate!==a)throw Error(z(190))}if(n.tag!==3)throw Error(z(188));return n.stateNode.current===n?e:t}function s0(e){var t=e.tag;if(t===5||t===26||t===27||t===6)return e;for(e=e.child;e!==null;){if(t=s0(e),t!==null)return t;e=e.sibling}return null}function Mn(e,t,n,a,r,o){for(;e!==null;){if((e.tag===5||e.tag===27||e.tag===6)&&n(e,a,r,o)||(e.tag!==22||e.memoizedState===null)&&(t||e.tag!==5&&e.tag!==27)&&Mn(e.child,t,n,a,r,o))return!0;e=e.sibling}return!1}function si(e){for(e=e.return;e!==null;){if(e.tag===3||e.tag===5||e.tag===27)return e;e=e.return}return null}function wx(e){var t=!1;for(e=e.return;e!==null&&(e.tag===4&&(t=!0),!(e.tag===3||e.tag===5||e.tag===27));)e=e.return;return t}function u0(e){var t=[null,null],n=si(e);return n===null||c0(t,e,n.child,{foundSelf:!1}),t}function c0(e,t,n,a){for(;n!==null;){if(n===t)a.foundSelf=!0;else if(n.tag===5||n.tag===27||n.tag===6){if(a.foundSelf)return e[1]=n,!0;e[0]=n}else if((n.tag!==22||n.memoizedState===null)&&c0(e,t,n.child,a))return!0;n=n.sibling}return!1}function gt(e){switch(e.tag){case 5:case 27:case 6:return e.stateNode;case 3:return e.stateNode.containerInfo;default:throw Error(z(559))}}var Ki=null,Rh=null;function NA(e,t,n){return e===n?!0:e===t?(Ki=e,!0):!1}function AA(e,t,n){return e===n?(Rh=e,!1):e===t?(Rh!==null&&(Ki=e),!0):!1}function kx(e){if(e===null)return null;do e=e===null?null:e.return;while(e&&e.tag!==5&&e.tag!==27&&e.tag!==3);return e||null}function Bh(e,t,n){for(var a=0,r=e;r;r=n(r))a++;r=0;for(var o=t;o;o=n(o))r++;for(;0<a-r;)e=n(e),a--;for(;0<r-a;)t=n(t),r--;for(;a--;){if(e===t||t!==null&&e===t.alternate)return e;e=n(e),t=n(t)}return null}var Oe=Object.assign,CA=Symbol.for("react.element"),Iu=Symbol.for("react.transitional.element"),ds=Symbol.for("react.portal"),Fi=Symbol.for("react.fragment"),d0=Symbol.for("react.strict_mode"),Oh=Symbol.for("react.profiler"),p0=Symbol.for("react.consumer"),Fa=Symbol.for("react.context"),Yf=Symbol.for("react.forward_ref"),zh=Symbol.for("react.suspense"),_h=Symbol.for("react.suspense_list"),Gf=Symbol.for("react.memo"),Zr=Symbol.for("react.lazy"),Lh=Symbol.for("react.activity"),EA=Symbol.for("react.legacy_hidden"),MA=Symbol.for("react.memo_cache_sentinel"),Dh=Symbol.for("react.view_transition"),RA=Symbol.for("react.recoverable"),Sx=Symbol.iterator;function os(e){return e===null||typeof e!="object"?null:(e=Sx&&e[Sx]||e["@@iterator"],typeof e=="function"?e:null)}var BA=Symbol.for("react.client.reference");function Hh(e){if(e==null)return null;if(typeof e=="function")return e.$$typeof===BA?null:e.displayName||e.name||null;if(typeof e=="string")return e;switch(e){case Fi:return"Fragment";case Oh:return"Profiler";case d0:return"StrictMode";case zh:return"Suspense";case _h:return"SuspenseList";case Lh:return"Activity";case Dh:return"ViewTransition"}if(typeof e=="object")switch(e.$$typeof){case ds:return"Portal";case Fa:return e.displayName||"Context";case p0:return(e._context.displayName||"Context")+".Consumer";case Yf:var t=e.render;return e=e.displayName,e||(e=t.displayName||t.name||"",e=e!==""?"ForwardRef("+e+")":"ForwardRef"),e;case Gf:return t=e.displayName||null,t!==null?t:Hh(e.type)||"Memo";case Zr:t=e._payload,e=e._init;try{return Hh(e(t))}catch{}}return null}var ps=Array.isArray,W=r0.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,ve=SA.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,Zo={pending:!1,data:null,method:null,action:null},$h=[],Zi=-1;function tr(e){return{current:e}}function $t(e){0>Zi||(e.current=$h[Zi],$h[Zi]=null,Zi--)}function He(e,t){Zi++,$h[Zi]=e.current,e.current=t}var Wa=tr(null),Ms=tr(null),ro=tr(null),Cc=tr(null);function Ec(e,t){switch(He(ro,t),He(Ms,e),He(Wa,null),t.nodeType){case 9:case 11:e=(e=t.documentElement)&&(e=e.namespaceURI)?Hy(e):0;break;default:if(e=t.tagName,t=t.namespaceURI)t=Hy(t),e=_1(t,e);else switch(e){case"svg":e=1;break;case"math":e=2;break;default:e=0}}$t(Wa),He(Wa,e)}function bl(){$t(Wa),$t(Ms),$t(ro)}function Uh(e){var t=e.memoizedState;t!==null&&(Nl._currentValue=t.memoizedState,He(Cc,e)),t=Wa.current;var n=_1(t,e.type);t!==n&&(He(Ms,e),He(Wa,n))}function Mc(e){Ms.current===e&&($t(Wa),$t(Ms)),Cc.current===e&&($t(Cc),Nl._currentValue=Zo)}var Jp,Tx;function Kr(e){if(Jp===void 0)try{throw Error()}catch(n){var t=n.stack.trim().match(/\n( *(at )?)/);Jp=t&&t[1]||"",Tx=-1<n.stack.indexOf(`
    at`)?" (<anonymous>)":-1<n.stack.indexOf("@")?"@unknown:0:0":""}return`
`+Jp+e+Tx}var eh=!1;function th(e,t){if(!e||eh)return"";eh=!0;var n=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{var a={DetermineComponentFrameRoot:function(){try{if(t){var p=function(){throw Error()};if(Object.defineProperty(p.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){try{Reflect.construct(p,[])}catch(f){var d=f}Reflect.construct(e,[],p)}else{try{p.call()}catch(f){d=f}p=!1;try{var h=Object.getOwnPropertyDescriptor(e.prototype,"props");Object.defineProperty(e.prototype,"props",{configurable:!0,set:function(){throw Error()}}),p=!0,new e}finally{p&&(h!==void 0?Object.defineProperty(e.prototype,"props",h):delete e.prototype.props)}}}else{try{throw Error()}catch(f){d=f}(p=e())&&typeof p.catch=="function"&&p.catch(function(){})}}catch(f){if(f&&d&&typeof f.stack=="string")return[f.stack,d.stack]}return[null,null]}};a.DetermineComponentFrameRoot.displayName="DetermineComponentFrameRoot";var r=Object.getOwnPropertyDescriptor(a.DetermineComponentFrameRoot,"name");r&&r.configurable&&Object.defineProperty(a.DetermineComponentFrameRoot,"name",{value:"DetermineComponentFrameRoot"});var o=a.DetermineComponentFrameRoot(),i=o[0],l=o[1];if(i&&l){var s=i.split(`
`),u=l.split(`
`);for(r=a=0;a<s.length&&!s[a].includes("DetermineComponentFrameRoot");)a++;for(;r<u.length&&!u[r].includes("DetermineComponentFrameRoot");)r++;if(a===s.length||r===u.length)for(a=s.length-1,r=u.length-1;1<=a&&0<=r&&s[a]!==u[r];)r--;for(;1<=a&&0<=r;a--,r--)if(s[a]!==u[r]){if(a!==1||r!==1)do if(a--,r--,0>r||s[a]!==u[r]){var c=`
`+s[a].replace(" at new "," at ");return e.displayName&&c.includes("<anonymous>")&&(c=c.replace("<anonymous>",e.displayName)),c}while(1<=a&&0<=r);break}}}finally{eh=!1,Error.prepareStackTrace=n}return(n=e?e.displayName||e.name:"")?Kr(n):""}function OA(e,t){switch(e.tag){case 26:case 27:case 5:return Kr(e.type);case 16:return Kr("Lazy");case 13:return e.child!==t&&t!==null?Kr("Suspense Fallback"):Kr("Suspense");case 19:return Kr("SuspenseList");case 0:case 15:return th(e.type,!1);case 11:return th(e.type.render,!1);case 1:return th(e.type,!0);case 31:return Kr("Activity");case 30:return Kr("ViewTransition");default:return""}}function Nx(e){try{var t="",n=null;do t+=OA(e,n),n=e,e=e.return;while(e);return t}catch(a){return`
Error generating stack: `+a.message+`
`+a.stack}}var jh=Object.prototype.hasOwnProperty,Xf=xt.unstable_scheduleCallback,nh=xt.unstable_cancelCallback,zA=xt.unstable_shouldYield,_A=xt.unstable_requestPaint,Yn=xt.unstable_now,LA=xt.unstable_getCurrentPriorityLevel,h0=xt.unstable_ImmediatePriority,f0=xt.unstable_UserBlockingPriority,Rc=xt.unstable_NormalPriority,DA=xt.unstable_LowPriority,b0=xt.unstable_IdlePriority,HA=xt.log,$A=xt.unstable_setDisableYieldValue,Vs=null,Gn=null;function Wr(e){if(typeof HA=="function"&&$A(e),Gn&&typeof Gn.setStrictMode=="function")try{Gn.setStrictMode(Vs,e)}catch{}}var Xn=Math.clz32?Math.clz32:IA,UA=Math.log,jA=Math.LN2;function IA(e){return e>>>=0,e===0?32:31-(UA(e)/jA|0)|0}var Yu=256,Gu=262144,Xu=4194304;function Xo(e){var t=e&42;if(t!==0)return t;switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:return 64;case 128:return 128;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:return e&-e;case 262144:case 524288:case 1048576:case 2097152:return e&3932160;case 4194304:case 8388608:case 16777216:case 33554432:return e&62914560;case 67108864:return 67108864;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 0;default:return e}}function nd(e,t,n){var a=e.pendingLanes;if(a===0)return 0;var r=0,o=e.suspendedLanes,i=e.pingedLanes;e=e.warmLanes;var l=a&134217727;return l!==0?(a=l&~o,a!==0?r=Xo(a):(i&=l,i!==0?r=Xo(i):n||(n=l&~e,n!==0&&(r=Xo(n))))):(l=a&~o,l!==0?r=Xo(l):i!==0?r=Xo(i):n||(n=a&~e,n!==0&&(r=Xo(n)))),r===0?0:t!==0&&t!==r&&(t&o)===0&&(o=r&-r,n=t&-t,o>=n||o===32&&(n&4194048)!==0)?t:r}function Ks(e,t){return(e.pendingLanes&~(e.suspendedLanes&~e.pingedLanes)&t)===0}function m0(e,t){(t&8)!==0&&(t|=t&32);var n=e.entangledLanes;if(n!==0)for(e=e.entanglements,n&=t;0<n;){var a=31-Xn(n),r=1<<a;t|=e[a],n&=~r}return t}function YA(e,t){switch(e){case 1:case 2:case 4:case 8:case 64:return t+250;case 16:case 32:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return t+5e3;case 4194304:case 8388608:case 16777216:case 33554432:return-1;case 67108864:case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function g0(){var e=Xu;return Xu<<=1,(Xu&62914560)===0&&(Xu=4194304),e}function ah(e){for(var t=[],n=0;31>n;n++)t.push(e);return t}function Fs(e,t){e.pendingLanes|=t,t!==268435456&&(e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0)}function GA(e,t,n,a,r,o){var i=e.pendingLanes;e.pendingLanes=n,e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0,e.expiredLanes&=n,e.entangledLanes&=n,e.errorRecoveryDisabledLanes&=n,e.shellSuspendCounter=0;var l=e.entanglements,s=e.expirationTimes,u=e.hiddenUpdates;for(n=i&~n;0<n;){var c=31-Xn(n),p=1<<c;l[c]=0,s[c]=-1;var d=u[c];if(d!==null)for(u[c]=null,c=0;c<d.length;c++){var h=d[c];h!==null&&(h.lane&=-536870913)}n&=~p}a!==0&&x0(e,a,0),o!==0&&r===0&&e.tag!==0&&(e.suspendedLanes|=o&~(i&~t))}function x0(e,t,n){e.pendingLanes|=t,e.suspendedLanes&=~t;var a=31-Xn(t);e.entangledLanes|=t,e.entanglements[a]=e.entanglements[a]|1073741824|n&261930}function y0(e,t){var n=e.entangledLanes|=t;for(e=e.entanglements;n;){var a=31-Xn(n),r=1<<a;r&t|e[a]&t&&(e[a]|=t),n&=~r}}function v0(e,t){var n=t&-t;return n=(n&42)!==0?1:qf(n),(n&(e.suspendedLanes|t))!==0?0:n}function qf(e){switch(e){case 2:e=1;break;case 8:e=4;break;case 32:e=16;break;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:e=128;break;case 268435456:e=134217728;break;default:e=0}return e}function Vf(e){return e&=-e,2<e?8<e?(e&134217727)!==0?32:268435456:8:2}function w0(){var e=ve.p;return e!==0?e:(e=window.event,e===void 0?32:nw(e.type))}function Ax(e,t){var n=ve.p;try{return ve.p=e,t()}finally{ve.p=n}}var Rr=Math.random().toString(36).slice(2),Dt="__reactFiber$"+Rr,Rn="__reactProps$"+Rr,El="__reactContainer$"+Rr,Cx="__reactEvents$"+Rr,XA="__reactListeners$"+Rr,qA="__reactHandles$"+Rr,Ex="__reactResources$"+Rr,Zs="__reactMarker$"+Rr,Bc="__reactLoad$"+Rr;function ad(e){delete e[Dt],delete e[Rn],delete e[XA],delete e[qA]}function Ko(e){var t;if(t=e[Dt])return t;for(var n=e.parentNode;n;){if(t=n[El]||n[Dt]){if(n=t.alternate,t.child!==null||n!==null&&n.child!==null)for(e=qy(e);e!==null;){if(n=e[Dt])return n;e=qy(e)}return t}e=n,n=e.parentNode}return null}function Ml(e){if(e=e[Dt]||e[El]){var t=e.tag;if(t===5||t===6||t===13||t===31||t===26||t===27||t===3)return e}return null}function hs(e){var t=e.tag;if(t===5||t===26||t===27||t===6)return e.stateNode;throw Error(z(33))}function ol(e){var t=e[Ex];return t||(t=e[Ex]={hoistableStyles:new Map,hoistableScripts:new Map}),t}function Nt(e){e[Zs]=!0}function k0(e){e[Bc]=void 0}var S0=new Set,T0={};function ui(e,t){ml(e,t),ml(e+"Capture",t)}function ml(e,t){for(T0[e]=t,e=0;e<t.length;e++)S0.add(t[e])}var VA=RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"),Mx={},Rx={};function KA(e){return jh.call(Rx,e)?!0:jh.call(Mx,e)?!1:VA.test(e)?Rx[e]=!0:(Mx[e]=!0,!1)}var be=!1;function Bx(){var e=be;return be=!1,e}function sc(e,t,n){if(KA(t))if(n===null)e.removeAttribute(t);else{switch(typeof n){case"undefined":case"function":case"symbol":e.removeAttribute(t);return;case"boolean":var a=t.toLowerCase().slice(0,5);if(a!=="data-"&&a!=="aria-"){e.removeAttribute(t);return}}e.setAttribute(t,n)}}function qu(e,t,n){if(n===null)e.removeAttribute(t);else{switch(typeof n){case"undefined":case"function":case"symbol":case"boolean":e.removeAttribute(t);return}e.setAttribute(t,n)}}function xr(e,t,n,a){if(a===null)e.removeAttribute(n);else{switch(typeof a){case"undefined":case"function":case"symbol":case"boolean":e.removeAttribute(n);return}e.setAttributeNS(t,n,a)}}function $n(e){switch(typeof e){case"bigint":case"boolean":case"number":case"string":case"undefined":return e;case"object":return e;default:return""}}function N0(e){var t=e.type;return(e=e.nodeName)&&e.toLowerCase()==="input"&&(t==="checkbox"||t==="radio")}function FA(e,t,n){var a=Object.getOwnPropertyDescriptor(e.constructor.prototype,t);if(!e.hasOwnProperty(t)&&typeof a<"u"&&typeof a.get=="function"&&typeof a.set=="function"){var r=a.get,o=a.set;return Object.defineProperty(e,t,{configurable:!0,get:function(){return r.call(this)},set:function(i){n=""+i,o.call(this,i)}}),Object.defineProperty(e,t,{enumerable:a.enumerable}),{getValue:function(){return n},setValue:function(i){n=""+i},stopTracking:function(){e._valueTracker=null,delete e[t]}}}}function Ih(e){if(!e._valueTracker){var t=N0(e)?"checked":"value";e._valueTracker=FA(e,t,""+e[t])}}function A0(e){if(!e)return!1;var t=e._valueTracker;if(!t)return!0;var n=t.getValue(),a="";return e&&(a=N0(e)?e.checked?"true":"false":e.value),e=a,e!==n?(t.setValue(e),!0):!1}var ZA=/[\n"\\]/g;function aa(e){return e.replace(ZA,function(t){return"\\"+t.charCodeAt(0).toString(16)+" "})}function Yh(e,t,n,a,r,o,i,l){e.name="",i!=null&&typeof i!="function"&&typeof i!="symbol"&&typeof i!="boolean"?e.type=i:e.removeAttribute("type"),t!=null?i==="number"?(t===0&&e.value===""||e.value!=t)&&(e.value=""+$n(t)):e.value!==""+$n(t)&&(e.value=""+$n(t)):i!=="submit"&&i!=="reset"||e.removeAttribute("value"),t!=null?i==="number"&&e.value==t?rh(e,$n(e.value)):rh(e,$n(t)):n!=null?rh(e,$n(n)):a!=null&&e.removeAttribute("value"),r==null&&o!=null&&(e.defaultChecked=!!o),r!=null&&(e.checked=r&&typeof r!="function"&&typeof r!="symbol"),l!=null&&typeof l!="function"&&typeof l!="symbol"&&typeof l!="boolean"?e.name=""+$n(l):e.removeAttribute("name")}function C0(e,t,n,a,r,o,i,l){if(o!=null&&typeof o!="function"&&typeof o!="symbol"&&typeof o!="boolean"&&(e.type=o),t!=null||n!=null){if(!(o!=="submit"&&o!=="reset"||t!=null)){Ih(e);return}n=n!=null?""+$n(n):"",t=t!=null?""+$n(t):n,l||t===e.value||(e.value=t),e.defaultValue=t}a=a??r,a=typeof a!="function"&&typeof a!="symbol"&&!!a,e.checked=l?e.checked:!!a,e.defaultChecked=!!a,i!=null&&typeof i!="function"&&typeof i!="symbol"&&typeof i!="boolean"&&(e.name=i),Ih(e)}function rh(e,t){e.defaultValue!==""+t&&(e.defaultValue=""+t)}function il(e,t,n,a){if(e=e.options,t){t={};for(var r=0;r<n.length;r++)t["$"+n[r]]=!0;for(n=0;n<e.length;n++)r=t.hasOwnProperty("$"+e[n].value),e[n].selected!==r&&(e[n].selected=r),r&&a&&(e[n].defaultSelected=!0)}else{for(n=""+$n(n),t=null,r=0;r<e.length;r++){if(e[r].value===n){e[r].selected=!0,a&&(e[r].defaultSelected=!0);return}t!==null||e[r].disabled||(t=e[r])}t!==null&&(t.selected=!0)}}function E0(e,t,n){if(t!=null&&(t=""+$n(t),t!==e.value&&(e.value=t),n==null)){e.defaultValue!==t&&(e.defaultValue=t);return}e.defaultValue=n!=null?""+$n(n):""}function M0(e,t,n,a){if(t==null){if(a!=null){if(n!=null)throw Error(z(92));if(ps(a)){if(1<a.length)throw Error(z(93));a=a[0]}n=a}n==null&&(n=""),t=n}n=$n(t),e.defaultValue=n,a=e.textContent,a===n&&a!==""&&a!==null&&(e.value=a),Ih(e)}function gl(e,t){if(t){var n=e.firstChild;if(n&&n===e.lastChild&&n.nodeType===3){n.nodeValue=t;return}}e.textContent=t}var QA=new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));function Ox(e,t,n){var a=t.indexOf("--")===0;n==null||typeof n=="boolean"||n===""?a?e.setProperty(t,""):t==="float"?e.cssFloat="":e[t]="":a?e.setProperty(t,n):typeof n!="number"||n===0||QA.has(t)?t==="float"?e.cssFloat=n:e[t]=(""+n).trim():e[t]=n+"px"}function R0(e,t,n){if(t!=null&&typeof t!="object")throw Error(z(62));if(e=e.style,n!=null){for(var a in n)!n.hasOwnProperty(a)||t!=null&&t.hasOwnProperty(a)||(a.indexOf("--")===0?e.setProperty(a,""):a==="float"?e.cssFloat="":e[a]="",be=!0);for(var r in t)a=t[r],t.hasOwnProperty(r)&&n[r]!==a&&(Ox(e,r,a),be=!0)}else for(var o in t)t.hasOwnProperty(o)&&Ox(e,o,t[o])}function Kf(e){if(e.indexOf("-")===-1)return!1;switch(e){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var PA=new Map([["acceptCharset","accept-charset"],["htmlFor","for"],["httpEquiv","http-equiv"],["crossOrigin","crossorigin"],["accentHeight","accent-height"],["alignmentBaseline","alignment-baseline"],["arabicForm","arabic-form"],["baselineShift","baseline-shift"],["capHeight","cap-height"],["clipPath","clip-path"],["clipRule","clip-rule"],["colorInterpolation","color-interpolation"],["colorInterpolationFilters","color-interpolation-filters"],["colorProfile","color-profile"],["colorRendering","color-rendering"],["dominantBaseline","dominant-baseline"],["enableBackground","enable-background"],["fillOpacity","fill-opacity"],["fillRule","fill-rule"],["floodColor","flood-color"],["floodOpacity","flood-opacity"],["fontFamily","font-family"],["fontSize","font-size"],["fontSizeAdjust","font-size-adjust"],["fontStretch","font-stretch"],["fontStyle","font-style"],["fontVariant","font-variant"],["fontWeight","font-weight"],["glyphName","glyph-name"],["glyphOrientationHorizontal","glyph-orientation-horizontal"],["glyphOrientationVertical","glyph-orientation-vertical"],["horizAdvX","horiz-adv-x"],["horizOriginX","horiz-origin-x"],["imageRendering","image-rendering"],["letterSpacing","letter-spacing"],["lightingColor","lighting-color"],["markerEnd","marker-end"],["markerMid","marker-mid"],["markerStart","marker-start"],["maskType","mask-type"],["overlinePosition","overline-position"],["overlineThickness","overline-thickness"],["paintOrder","paint-order"],["panose-1","panose-1"],["pointerEvents","pointer-events"],["renderingIntent","rendering-intent"],["shapeRendering","shape-rendering"],["stopColor","stop-color"],["stopOpacity","stop-opacity"],["strikethroughPosition","strikethrough-position"],["strikethroughThickness","strikethrough-thickness"],["strokeDasharray","stroke-dasharray"],["strokeDashoffset","stroke-dashoffset"],["strokeLinecap","stroke-linecap"],["strokeLinejoin","stroke-linejoin"],["strokeMiterlimit","stroke-miterlimit"],["strokeOpacity","stroke-opacity"],["strokeWidth","stroke-width"],["textAnchor","text-anchor"],["textDecoration","text-decoration"],["textRendering","text-rendering"],["transformOrigin","transform-origin"],["underlinePosition","underline-position"],["underlineThickness","underline-thickness"],["unicodeBidi","unicode-bidi"],["unicodeRange","unicode-range"],["unitsPerEm","units-per-em"],["vAlphabetic","v-alphabetic"],["vHanging","v-hanging"],["vIdeographic","v-ideographic"],["vMathematical","v-mathematical"],["vectorEffect","vector-effect"],["vertAdvY","vert-adv-y"],["vertOriginX","vert-origin-x"],["vertOriginY","vert-origin-y"],["wordSpacing","word-spacing"],["writingMode","writing-mode"],["xmlnsXlink","xmlns:xlink"],["xHeight","x-height"]]),WA=/^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;function uc(e){return WA.test(""+e)?"javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')":e}function Za(){}var Gh=null;function Ff(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}var Qi=null,ll=null;function zx(e){var t=Ml(e);if(t&&(e=t.stateNode)){var n=e[Rn]||null;e:switch(e=t.stateNode,t.type){case"input":if(Yh(e,n.value,n.defaultValue,n.defaultValue,n.checked,n.defaultChecked,n.type,n.name),t=n.name,n.type==="radio"&&t!=null){for(n=e;n.parentNode;)n=n.parentNode;for(n=n.querySelectorAll('input[name="'+aa(""+t)+'"][type="radio"]'),t=0;t<n.length;t++){var a=n[t];if(a!==e&&a.form===e.form){var r=a[Rn]||null;if(!r)throw Error(z(90));Yh(a,r.value,r.defaultValue,r.defaultValue,r.checked,r.defaultChecked,r.type,r.name)}}for(t=0;t<n.length;t++)a=n[t],a.form===e.form&&A0(a)}break e;case"textarea":E0(e,n.value,n.defaultValue);break e;case"select":t=n.value,t!=null&&il(e,!!n.multiple,t,!1)}}}var oh=!1;function B0(e,t,n){if(oh)return e(t,n);oh=!0;try{var a=e(t);return a}finally{if(oh=!1,(Qi!==null||ll!==null)&&(gd(),Qi&&(t=Qi,e=ll,ll=Qi=null,zx(t),e)))for(t=0;t<e.length;t++)zx(e[t])}}function Rs(e,t){var n=e.stateNode;if(n===null)return null;var a=n[Rn]||null;if(a===null)return null;n=a[t];e:switch(t){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(a=!a.disabled)||(e=e.type,a=!(e==="button"||e==="input"||e==="select"||e==="textarea")),e=!a;break e;default:e=!1}if(e)return null;if(n&&typeof n!="function")throw Error(z(231,t,typeof n));return n}var Tr=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),Xh=!1;if(Tr)try{Ii={},Object.defineProperty(Ii,"passive",{get:function(){Xh=!0}}),window.addEventListener("test",Ii,Ii),window.removeEventListener("test",Ii,Ii)}catch{Xh=!1}var Ii,Jr=null,Zf=null,cc=null;function O0(){if(cc)return cc;var e,t=Zf,n=t.length,a,r="value"in Jr?Jr.value:Jr.textContent,o=r.length;for(e=0;e<n&&t[e]===r[e];e++);var i=n-e;for(a=1;a<=i&&t[n-a]===r[o-a];a++);return cc=r.slice(e,1<a?1-a:void 0)}function dc(e){var t=e.keyCode;return"charCode"in e?(e=e.charCode,e===0&&t===13&&(e=13)):e=t,e===10&&(e=13),32<=e||e===13?e:0}function Vu(){return!0}function _x(){return!1}function hn(e){function t(n,a,r,o,i){this._reactName=n,this._targetInst=r,this.type=a,this.nativeEvent=o,this.target=i,this.currentTarget=null;for(var l in e)e.hasOwnProperty(l)&&(n=e[l],this[l]=n?n(o):o[l]);return this.isDefaultPrevented=(o.defaultPrevented!=null?o.defaultPrevented:o.returnValue===!1)?Vu:_x,this.isPropagationStopped=_x,this}return Oe(t.prototype,{preventDefault:function(){this.defaultPrevented=!0;var n=this.nativeEvent;n&&(n.preventDefault?n.preventDefault():typeof n.returnValue!="unknown"&&(n.returnValue=!1),this.isDefaultPrevented=Vu)},stopPropagation:function(){var n=this.nativeEvent;n&&(n.stopPropagation?n.stopPropagation():typeof n.cancelBubble!="unknown"&&(n.cancelBubble=!0),this.isPropagationStopped=Vu)},persist:function(){},isPersistent:Vu}),t}var vo={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},rd=hn(vo),Qs=Oe({},vo,{view:0,detail:0}),JA=hn(Qs),ih,lh,is,od=Oe({},Qs,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:Qf,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){return"movementX"in e?e.movementX:(e!==is&&(is&&e.type==="mousemove"?(ih=e.screenX-is.screenX,lh=e.screenY-is.screenY):lh=ih=0,is=e),ih)},movementY:function(e){return"movementY"in e?e.movementY:lh}}),Lx=hn(od),eC=Oe({},od,{dataTransfer:0}),tC=hn(eC),nC=Oe({},Qs,{relatedTarget:0}),sh=hn(nC),aC=Oe({},vo,{animationName:0,elapsedTime:0,pseudoElement:0}),rC=hn(aC),oC=Oe({},vo,{clipboardData:function(e){return"clipboardData"in e?e.clipboardData:window.clipboardData}}),iC=hn(oC),lC=Oe({},vo,{data:0}),Dx=hn(lC),sC={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},uC={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},cC={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function dC(e){var t=this.nativeEvent;return t.getModifierState?t.getModifierState(e):(e=cC[e])?!!t[e]:!1}function Qf(){return dC}var pC=Oe({},Qs,{key:function(e){if(e.key){var t=sC[e.key]||e.key;if(t!=="Unidentified")return t}return e.type==="keypress"?(e=dc(e),e===13?"Enter":String.fromCharCode(e)):e.type==="keydown"||e.type==="keyup"?uC[e.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:Qf,charCode:function(e){return e.type==="keypress"?dc(e):0},keyCode:function(e){return e.type==="keydown"||e.type==="keyup"?e.keyCode:0},which:function(e){return e.type==="keypress"?dc(e):e.type==="keydown"||e.type==="keyup"?e.keyCode:0}}),hC=hn(pC),fC=Oe({},od,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),Hx=hn(fC),bC=Oe({},vo,{submitter:0}),mC=hn(bC),gC=Oe({},Qs,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:Qf}),xC=hn(gC),yC=Oe({},vo,{propertyName:0,elapsedTime:0,pseudoElement:0}),vC=hn(yC),wC=Oe({},od,{deltaX:function(e){return"deltaX"in e?e.deltaX:"wheelDeltaX"in e?-e.wheelDeltaX:0},deltaY:function(e){return"deltaY"in e?e.deltaY:"wheelDeltaY"in e?-e.wheelDeltaY:"wheelDelta"in e?-e.wheelDelta:0},deltaZ:0,deltaMode:0}),kC=hn(wC),SC=Oe({},vo,{newState:0,oldState:0,source:0}),TC=hn(SC),NC=[9,13,27,32],Pf=Tr&&"CompositionEvent"in window,ms=null;Tr&&"documentMode"in document&&(ms=document.documentMode);var AC=Tr&&"TextEvent"in window&&!ms,z0=Tr&&(!Pf||ms&&8<ms&&11>=ms),$x=" ",Ux=!1;function _0(e,t){switch(e){case"keyup":return NC.indexOf(t.keyCode)!==-1;case"keydown":return t.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function L0(e){return e=e.detail,typeof e=="object"&&"data"in e?e.data:null}var Pi=!1;function CC(e,t){switch(e){case"compositionend":return L0(t);case"keypress":return t.which!==32?null:(Ux=!0,$x);case"textInput":return e=t.data,e===$x&&Ux?null:e;default:return null}}function EC(e,t){if(Pi)return e==="compositionend"||!Pf&&_0(e,t)?(e=O0(),cc=Zf=Jr=null,Pi=!1,e):null;switch(e){case"paste":return null;case"keypress":if(!(t.ctrlKey||t.altKey||t.metaKey)||t.ctrlKey&&t.altKey){if(t.char&&1<t.char.length)return t.char;if(t.which)return String.fromCharCode(t.which)}return null;case"compositionend":return z0&&t.locale!=="ko"?null:t.data;default:return null}}var MC={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function jx(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t==="input"?!!MC[e.type]:t==="textarea"}function D0(e,t,n,a){Qi?ll?ll.push(a):ll=[a]:Qi=a,t=Jc(t,"onChange"),0<t.length&&(n=new rd("onChange","change",null,n,a),e.push({event:n,listeners:t}))}var gs=null,Bs=null;function RC(e){B1(e,0)}function id(e){var t=hs(e);if(A0(t))return e}function Ix(e,t){if(e==="change")return t}var H0=!1;Tr&&(Tr?(Fu="oninput"in document,Fu||(uh=document.createElement("div"),uh.setAttribute("oninput","return;"),Fu=typeof uh.oninput=="function"),Ku=Fu):Ku=!1,H0=Ku&&(!document.documentMode||9<document.documentMode));var Ku,Fu,uh;function Yx(){gs&&(gs.detachEvent("onpropertychange",$0),Bs=gs=null)}function $0(e){if(e.propertyName==="value"&&id(Bs)){var t=[];D0(t,Bs,e,Ff(e)),B0(RC,t)}}function BC(e,t,n){e==="focusin"?(Yx(),gs=t,Bs=n,gs.attachEvent("onpropertychange",$0)):e==="focusout"&&Yx()}function OC(e){if(e==="selectionchange"||e==="keyup"||e==="keydown")return id(Bs)}function zC(e,t){if(e==="click")return id(t)}function _C(e,t){if(e==="input"||e==="change")return id(t)}function LC(e,t){return e===t&&(e!==0||1/e===1/t)||e!==e&&t!==t}var Vn=typeof Object.is=="function"?Object.is:LC;function Os(e,t){if(Vn(e,t))return!0;if(typeof e!="object"||e===null||typeof t!="object"||t===null)return!1;var n=Object.keys(e),a=Object.keys(t);if(n.length!==a.length)return!1;for(a=0;a<n.length;a++){var r=n[a];if(!jh.call(t,r)||!Vn(e[r],t[r]))return!1}return!0}function qh(e){if(e=e||(typeof document<"u"?document:void 0),typeof e>"u")return null;try{return e.activeElement||e.body}catch{return e.body}}function Gx(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function Xx(e,t){var n=Gx(e);e=0;for(var a;n;){if(n.nodeType===3){if(a=e+n.textContent.length,e<=t&&a>=t)return{node:n,offset:t-e};e=a}e:{for(;n;){if(n.nextSibling){n=n.nextSibling;break e}n=n.parentNode}n=void 0}n=Gx(n)}}function U0(e,t){return e&&t?e===t?!0:e&&e.nodeType===3?!1:t&&t.nodeType===3?U0(e,t.parentNode):"contains"in e?e.contains(t):e.compareDocumentPosition?!!(e.compareDocumentPosition(t)&16):!1:!1}function j0(e){e=e!=null&&e.ownerDocument!=null&&e.ownerDocument.defaultView!=null?e.ownerDocument.defaultView:window;for(var t=qh(e.document);t instanceof e.HTMLIFrameElement;){try{var n=typeof t.contentWindow.location.href=="string"}catch{n=!1}if(n)e=t.contentWindow;else break;t=qh(e.document)}return t}function Wf(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t&&(t==="input"&&(e.type==="text"||e.type==="search"||e.type==="tel"||e.type==="url"||e.type==="password")||t==="textarea"||e.contentEditable==="true")}var DC=Tr&&"documentMode"in document&&11>=document.documentMode,Wi=null,Vh=null,xs=null,Kh=!1;function qx(e,t,n){var a=n.window===n?n.document:n.nodeType===9?n:n.ownerDocument;Kh||Wi==null||Wi!==qh(a)||(a=Wi,"selectionStart"in a&&Wf(a)?a={start:a.selectionStart,end:a.selectionEnd}:(a=(a.ownerDocument&&a.ownerDocument.defaultView||window).getSelection(),a={anchorNode:a.anchorNode,anchorOffset:a.anchorOffset,focusNode:a.focusNode,focusOffset:a.focusOffset}),xs&&Os(xs,a)||(xs=a,a=Jc(Vh,"onSelect"),0<a.length&&(t=new rd("onSelect","select",null,t,n),e.push({event:t,listeners:a}),t.target=Wi)))}function Yo(e,t){var n={};return n[e.toLowerCase()]=t.toLowerCase(),n["Webkit"+e]="webkit"+t,n["Moz"+e]="moz"+t,n}var Ji={animationend:Yo("Animation","AnimationEnd"),animationiteration:Yo("Animation","AnimationIteration"),animationstart:Yo("Animation","AnimationStart"),transitionrun:Yo("Transition","TransitionRun"),transitionstart:Yo("Transition","TransitionStart"),transitioncancel:Yo("Transition","TransitionCancel"),transitionend:Yo("Transition","TransitionEnd")},ch={},I0={};Tr&&(I0=document.createElement("div").style,"AnimationEvent"in window||(delete Ji.animationend.animation,delete Ji.animationiteration.animation,delete Ji.animationstart.animation),"TransitionEvent"in window||delete Ji.transitionend.transition);function ci(e){if(ch[e])return ch[e];if(!Ji[e])return e;var t=Ji[e],n;for(n in t)if(t.hasOwnProperty(n)&&n in I0)return ch[e]=t[n];return e}var Y0=ci("animationend"),G0=ci("animationiteration"),X0=ci("animationstart"),HC=ci("transitionrun"),$C=ci("transitionstart"),UC=ci("transitioncancel"),q0=ci("transitionend"),V0=new Map,Fh="abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");Fh.push("scrollEnd");function Oa(e,t){V0.set(e,t),ui(t,[e])}var jC=0;function Nr(e,t){if(e.name!=null&&e.name!=="auto")return e.name;if(t.autoName!==null)return t.autoName;e=Ba.identifierPrefix;var n=jC++;return e="_"+e+"t_"+n.toString(32)+"_",t.autoName=e}function Vx(e){if(e==null||typeof e=="string")return e;var t=null,n=fl;if(n!==null)for(var a=0;a<n.length;a++){var r=e[n[a]];if(r!=null){if(r==="none")return"none";t=t==null?r:t+(" "+r)}}return t??e.default}function Br(e,t){return e=Vx(e),t=Vx(t),t==null?e==="auto"?null:e:t==="auto"?null:t}var Oc=typeof reportError=="function"?reportError:function(e){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var t=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof e=="object"&&e!==null&&typeof e.message=="string"?String(e.message):String(e),error:e});if(!window.dispatchEvent(t))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",e);return}console.error(e)},ea=[],el=0,Jf=0;function ld(){for(var e=el,t=Jf=el=0;t<e;){var n=ea[t];ea[t++]=null;var a=ea[t];ea[t++]=null;var r=ea[t];ea[t++]=null;var o=ea[t];if(ea[t++]=null,a!==null&&r!==null){var i=a.pending;i===null?r.next=r:(r.next=i.next,i.next=r),a.pending=r}o!==0&&K0(n,r,o)}}function sd(e,t,n,a){ea[el++]=e,ea[el++]=t,ea[el++]=n,ea[el++]=a,Jf|=a,e.lanes|=a,e=e.alternate,e!==null&&(e.lanes|=a)}function eb(e,t,n,a){return sd(e,t,n,a),zc(e)}function di(e,t){return sd(e,null,null,t),zc(e)}function K0(e,t,n){e.lanes|=n;var a=e.alternate;a!==null&&(a.lanes|=n);for(var r=!1,o=e.return;o!==null;)o.childLanes|=n,a=o.alternate,a!==null&&(a.childLanes|=n),o.tag===22&&(e=o.stateNode,e===null||e._visibility&1||(r=!0)),e=o,o=o.return;return e.tag===3?(o=e.stateNode,r&&t!==null&&(r=31-Xn(n),e=o.hiddenUpdates,a=e[r],a===null?e[r]=[t]:a.push(t),t.lane=n|536870912),o):null}function zc(e){if(50<Es)throw Es=0,wc=null,Error(z(185));for(var t=e.return;t!==null;)e=t,t=e.return;return e.tag===3?e.stateNode:null}var tl={};function IC(e,t,n,a){this.tag=e,this.key=n,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.refCleanup=this.ref=null,this.pendingProps=t,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=a,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function Cn(e,t,n,a){return new IC(e,t,n,a)}function tb(e){return e=e.prototype,!(!e||!e.isReactComponent)}function kr(e,t){var n=e.alternate;return n===null?(n=Cn(e.tag,t,e.key,e.mode),n.elementType=e.elementType,n.type=e.type,n.stateNode=e.stateNode,n.alternate=e,e.alternate=n):(n.pendingProps=t,n.type=e.type,n.flags=0,n.subtreeFlags=0,n.deletions=null),n.flags=e.flags&1206910976,n.childLanes=e.childLanes,n.lanes=e.lanes,n.child=e.child,n.memoizedProps=e.memoizedProps,n.memoizedState=e.memoizedState,n.updateQueue=e.updateQueue,t=e.dependencies,n.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext},n.sibling=e.sibling,n.index=e.index,n.ref=e.ref,n.refCleanup=e.refCleanup,n}function F0(e,t){e.flags&=1206910978;var n=e.alternate;return n===null?(e.childLanes=0,e.lanes=t,e.child=null,e.subtreeFlags=0,e.memoizedProps=null,e.memoizedState=null,e.updateQueue=null,e.dependencies=null,e.stateNode=null):(e.childLanes=n.childLanes,e.lanes=n.lanes,e.child=n.child,e.subtreeFlags=0,e.deletions=null,e.memoizedProps=n.memoizedProps,e.memoizedState=n.memoizedState,e.updateQueue=n.updateQueue,e.type=n.type,t=n.dependencies,e.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext}),e}function pc(e,t,n,a,r,o){var i=0;if(a=e,typeof a=="function")tb(a)&&(i=1);else if(typeof a=="string")i=h3(e,n,Wa.current)?26:e==="html"||e==="head"||e==="body"?27:5;else e:switch(a){case Lh:return e=Cn(31,n,t,r),e.elementType=Lh,e.lanes=o,e;case Fi:return Qo(n.children,r,o,t);case d0:i=8,r|=24;break;case Oh:return e=Cn(12,n,t,r|2),e.elementType=Oh,e.lanes=o,e;case zh:return e=Cn(13,n,t,r),e.elementType=zh,e.lanes=o,e;case _h:return e=Cn(19,n,t,r),e.elementType=_h,e.lanes=o,e;case EA:case Dh:return e=r|32,e=Cn(30,n,t,e),e.elementType=Dh,e.lanes=o,e.stateNode={autoName:null,paired:null,clones:null,ref:null},e;default:if(typeof a=="object"&&a!==null)switch(a.$$typeof){case Fa:i=10;break e;case p0:i=9;break e;case Yf:i=11;break e;case Gf:i=14;break e;case Zr:i=16,a=null;break e}i=29,n=Error(z(130,e===null?"null":typeof e,"")),a=null}return t=Cn(i,n,t,r),t.elementType=e,t.type=a,t.lanes=o,t}function Qo(e,t,n,a){return e=Cn(7,e,a,t),e.lanes=n,e}function dh(e,t,n){return e=Cn(6,e,null,t),e.lanes=n,e}function Z0(e){var t=Cn(18,null,null,0);return t.stateNode=e,t}function ph(e,t,n){return t=Cn(4,e.children!==null?e.children:[],e.key,t),t.lanes=n,t.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},t}var Kx=new WeakMap;function ra(e,t){if(typeof e=="object"&&e!==null){var n=Kx.get(e);return n!==void 0?n:(t={value:e,source:t,stack:Nx(t)},Kx.set(e,t),t)}return{value:e,source:t,stack:Nx(t)}}var nl=[],al=0,_c=null,zs=0,ta=[],na=0,bo=null,Qa=1,Pa="";function vr(e,t){nl[al++]=zs,nl[al++]=_c,_c=e,zs=t}function Q0(e,t,n){ta[na++]=Qa,ta[na++]=Pa,ta[na++]=bo,bo=e;var a=Qa;e=Pa;var r=32-Xn(a)-1;a&=~(1<<r),n+=1;var o=32-Xn(t)+r;if(30<o){var i=r-r%5;o=(a&(1<<i)-1).toString(32),a>>=i,r-=i,Qa=1<<32-Xn(t)+r|n<<r|a,Pa=o+e}else Qa=1<<o|n<<r|a,Pa=e}function ud(e){e.return!==null&&(vr(e,1),Q0(e,1,0))}function nb(e){for(;e===_c;)_c=nl[--al],nl[al]=null,zs=nl[--al],nl[al]=null;for(;e===bo;)bo=ta[--na],ta[na]=null,Pa=ta[--na],ta[na]=null,Qa=ta[--na],ta[na]=null}function P0(e,t){ta[na++]=Qa,ta[na++]=Pa,ta[na++]=bo,Qa=t.id,Pa=t.overflow,bo=e}var At=null,De=null,re=!1,oo=null,oa=!1,Zh=Error(z(519));function mo(e){var t=Error(z(418,1<arguments.length&&arguments[1]!==void 0&&arguments[1]?"text":"HTML",""));throw _s(ra(t,e)),Zh}function Fx(e){var t=e.stateNode,n=e.type,a=e.memoizedProps;switch(t[Dt]=e,t[Rn]=a,n){case"dialog":le("cancel",t),le("close",t);break;case"iframe":case"object":case"embed":le("load",t);break;case"video":case"audio":for(n=0;n<$s.length;n++)le($s[n],t);break;case"source":le("error",t);break;case"img":case"image":case"link":le("error",t),le("load",t);break;case"details":le("toggle",t);break;case"input":le("invalid",t),C0(t,a.value,a.defaultValue,a.checked,a.defaultChecked,a.type,a.name,!0);break;case"select":le("invalid",t);break;case"textarea":le("invalid",t),M0(t,a.value,a.defaultValue,a.children)}n=a.children,typeof n!="string"&&typeof n!="number"&&typeof n!="bigint"||t.textContent===""+n||a.suppressHydrationWarning===!0||z1(t.textContent,n)?(a.popover!=null&&(le("beforetoggle",t),le("toggle",t)),a.onScroll!=null&&le("scroll",t),a.onScrollEnd!=null&&le("scrollend",t),a.onClick!=null&&(t.onclick=Za),t=!0):t=!1,t||mo(e,!0)}function Lc(e){for(At=e.return;At;)switch(At.tag){case 5:case 31:case 13:oa=!1;return;case 27:case 3:oa=!0;return;default:At=At.return}}function Yi(e){if(e!==At)return!1;if(!re)return Lc(e),re=!0,!1;var t=e.tag,n;if((n=t!==3&&t!==27)&&((n=t===5)&&(n=e.type,n=!(n!=="form"&&n!=="button")||_f(e.type,e.memoizedProps)),n=!n),n&&De&&mo(e),Lc(e),t===13){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(z(317));De=Xy(e)}else if(t===31){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(z(317));De=Xy(e)}else t===27?(t=De,wo(e.type)?(e=$f,$f=null,De=e):De=t):De=At?ia(e.stateNode.nextSibling):null;return!0}function ei(){De=At=null,re=!1}function hh(){var e=oo;return e!==null&&(Nn===null?Nn=e:Nn.push.apply(Nn,e),oo=null),e}function _s(e){oo===null?oo=[e]:oo.push(e)}var Qh=tr(null),pi=null,wr=null;function eo(e,t,n){He(Qh,t._currentValue),t._currentValue=n}function Sr(e){e._currentValue=Qh.current,$t(Qh)}function hc(e,t,n){for(;e!==null;){var a=e.alternate;if((e.childLanes&t)!==t?(e.childLanes|=t,a!==null&&(a.childLanes|=t)):a!==null&&(a.childLanes&t)!==t&&(a.childLanes|=t),e===n)break;e=e.return}}function Ph(e,t,n,a){var r=e.child;for(r!==null&&(r.return=e);r!==null;){var o=r.dependencies;if(o!==null){var i=r.child;o=o.firstContext;e:for(;o!==null;){var l=o;o=r;for(var s=0;s<t.length;s++)if(l.context===t[s]){o.lanes|=n,l=o.alternate,l!==null&&(l.lanes|=n),hc(o.return,n,e),a||(i=null);break e}o=l.next}}else if(r.tag===18){if(i=r.return,i===null)throw Error(z(341));i.lanes|=n,o=i.alternate,o!==null&&(o.lanes|=n),hc(i,n,e),i=null}else r.tag===13&&r.memoizedState!==null&&r.memoizedState.dehydrated===null?(r.lanes|=n,i=r.alternate,i!==null&&(i.lanes|=n),hc(r.return,n,e),i=r.child,i=i!==null?i.sibling:null):i=r.child;if(i!==null)i.return=r;else for(i=r;i!==null;){if(i===e){i=null;break}if(r=i.sibling,r!==null){r.return=i.return,i=r;break}i=i.return}r=i}}function ti(e,t,n,a){e=null;for(var r=t,o=!1;r!==null;){if(!o){if((r.flags&524288)!==0)o=!0;else if((r.flags&262144)!==0)break}if(r.tag===10){var i=r.alternate;if(i===null)throw Error(z(387));if(i=i.memoizedProps,i!==null){var l=r.type;Vn(r.pendingProps.value,i.value)||(e!==null?e.push(l):e=[l])}}else if(r===Cc.current){if(i=r.alternate,i===null)throw Error(z(387));i.memoizedState.memoizedState!==r.memoizedState.memoizedState&&(e!==null?e.push(Nl):e=[Nl])}r=r.return}return e!==null&&Ph(t,e,n,a),t.flags|=262144,e!==null}function Dc(e){for(e=e.firstContext;e!==null;){if(!Vn(e.context._currentValue,e.memoizedValue))return!0;e=e.next}return!1}function ni(e){pi=e,wr=null,e=e.dependencies,e!==null&&(e.firstContext=null)}function Ht(e){return W0(pi,e)}function Zu(e,t){return pi===null&&ni(e),W0(e,t)}function W0(e,t){var n=t._currentValue;if(t={context:t,memoizedValue:n,next:null},wr===null){if(e===null)throw Error(z(308));wr=t,e.dependencies={lanes:0,firstContext:t},e.flags|=524288}else wr=wr.next=t;return n}var YC=typeof AbortController<"u"?AbortController:function(){var e=[],t=this.signal={aborted:!1,addEventListener:function(n,a){e.push(a)}};this.abort=function(){t.aborted=!0,e.forEach(function(n){return n()})}},GC=xt.unstable_scheduleCallback,XC=xt.unstable_NormalPriority,ut={$$typeof:Fa,Consumer:null,Provider:null,_currentValue:null,_currentValue2:null,_threadCount:0};function ab(){return{controller:new YC,data:new Map,refCount:0}}function Ps(e){e.refCount--,e.refCount===0&&GC(XC,function(){e.controller.abort()})}function Zx(e,t){if((e.pendingLanes&4194048)!==0){var n=e.transitionTypes;for(n===null&&(n=e.transitionTypes=[]),e=0;e<t.length;e++){var a=t[e];n.indexOf(a)===-1&&n.push(a)}}}var fs=null;function qC(e){var t=e.transitionTypes;return e.transitionTypes=null,t}var ys=null,Wh=0,ai=0,sl=null;function VC(e,t){if(ys===null){var n=ys=[];Wh=0,ai=Bb(),sl={status:"pending",value:void 0,then:function(a){n.push(a)}}}return Wh++,t.then(Qx,Qx),t}function Qx(){if(--Wh===0&&(fs=null,ys!==null)){sl!==null&&(sl.status="fulfilled");var e=ys;ys=null,ai=0,sl=null;for(var t=0;t<e.length;t++)(0,e[t])()}}function KC(e,t){var n=[],a={status:"pending",value:null,reason:null,then:function(r){n.push(r)}};return e.then(function(){a.status="fulfilled",a.value=t;for(var r=0;r<n.length;r++)(0,n[r])(t)},function(r){for(a.status="rejected",a.reason=r,r=0;r<n.length;r++)(0,n[r])(void 0)}),a}var Px=W.S;W.S=function(e,t){if(m1=Yn(),typeof t=="object"&&t!==null&&typeof t.then=="function"&&VC(e,t),fs!==null)for(var n=kl;n!==null;)Zx(n,fs),n=n.next;if(n=e.types,n!==null){for(var a=kl;a!==null;)Zx(a,n),a=a.next;if(ai!==0){a=fs,a===null&&(a=fs=[]);for(var r=0;r<n.length;r++){var o=n[r];a.indexOf(o)===-1&&a.push(o)}}}Px!==null&&Px(e,t)};var Po=tr(null);function rb(){var e=Po.current;return e!==null?e:Be.pooledCache}function fc(e,t){t===null?He(Po,Po.current):He(Po,t.pool)}function J0(){var e=rb();return e===null?null:{parent:ut._currentValue,pool:e}}var Rl=Error(z(460)),ob=Error(z(474)),cd=Error(z(542)),Hc={then:function(){}};function Wx(e){return e=e.status,e==="fulfilled"||e==="rejected"}function ev(e,t,n){switch(n=e[n],n===void 0?e.push(t):n!==t&&(t.then(Za,Za),t=n),t.status){case"fulfilled":return t.value;case"rejected":throw e=t.reason,ey(e),e===void 0&&!("reason"in t)?Error(z(600)):e;default:if(typeof t.status=="string")t.then(Za,Za);else{if(e=Be,e!==null&&100<e.shellSuspendCounter)throw Error(z(482));e=t,e.status="pending",e.then(function(a){if(t.status==="pending"){var r=t;r.status="fulfilled",r.value=a}},function(a){if(t.status==="pending"){var r=t;r.status="rejected",r.reason=a}})}switch(t.status){case"fulfilled":return t.value;case"rejected":throw e=t.reason,ey(e),e}throw Wo=t,Rl}}function qo(e){try{var t=e._init;return t(e._payload)}catch(n){throw n!==null&&typeof n=="object"&&typeof n.then=="function"?(Wo=n,Rl):n}}var Wo=null;function Jx(){if(Wo===null)throw Error(z(459));var e=Wo;return Wo=null,e}function ey(e){if(e===Rl||e===cd)throw Error(z(483))}var ul=null,Ls=0;function Qu(e){var t=Ls;return Ls+=1,ul===null&&(ul=[]),ev(ul,e,t)}function Vr(e,t){t=t.props.ref,e.ref=t!==void 0?t:null}function Pu(e,t){throw t.$$typeof===CA?Error(z(525)):(e=Object.prototype.toString.call(t),Error(z(31,e==="[object Object]"?"object with keys {"+Object.keys(t).join(", ")+"}":e)))}function tv(e){function t(g,m){if(e){var b=g.deletions;b===null?(g.deletions=[m],g.flags|=16):b.push(m)}}function n(g,m){if(!e)return null;for(;m!==null;)t(g,m),m=m.sibling;return null}function a(g){for(var m=new Map;g!==null;)g.key===null?m.set(g.index,g):m.set(g.key,g),g=g.sibling;return m}function r(g,m){return g=kr(g,m),g.index=0,g.sibling=null,g}function o(g,m,b){return g.index=b,e?(b=g.alternate,b!==null?(b=b.index,b<m?(g.flags|=2,m):b):(g.flags|=134217730,m)):(g.flags|=1048576,m)}function i(g){return e&&g.alternate===null&&(g.flags|=134217730),g}function l(g,m,b,y){return m===null||m.tag!==6?(m=dh(b,g.mode,y),m.return=g,m):(m=r(m,b),m.return=g,m)}function s(g,m,b,y){var w=b.type;return w===Fi?(g=c(g,m,b.props.children,y,b.key),Vr(g,b),g):m!==null&&(m.elementType===w||typeof w=="object"&&w!==null&&w.$$typeof===Zr&&qo(w)===m.type)?(m=r(m,b.props),Vr(m,b),m.return=g,m):(m=pc(b.type,b.key,b.props,null,g.mode,y),Vr(m,b),m.return=g,m)}function u(g,m,b,y){return m===null||m.tag!==4||m.stateNode.containerInfo!==b.containerInfo||m.stateNode.implementation!==b.implementation?(m=ph(b,g.mode,y),m.return=g,m):(m=r(m,b.children||[]),m.return=g,m)}function c(g,m,b,y,w){return m===null||m.tag!==7?(m=Qo(b,g.mode,y,w),m.return=g,m):(m=r(m,b),m.return=g,m)}function p(g,m,b){if(typeof m=="string"&&m!==""||typeof m=="number"||typeof m=="bigint")return m=dh(""+m,g.mode,b),m.return=g,m;if(typeof m=="object"&&m!==null){switch(m.$$typeof){case Iu:return b=pc(m.type,m.key,m.props,null,g.mode,b),Vr(b,m),b.return=g,b;case ds:return m=ph(m,g.mode,b),m.return=g,m;case Zr:return m=qo(m),p(g,m,b)}if(ps(m)||os(m))return m=Qo(m,g.mode,b,null),m.return=g,m;if(typeof m.then=="function")return p(g,Qu(m),b);if(m.$$typeof===Fa)return p(g,Zu(g,m),b);Pu(g,m)}return null}function d(g,m,b,y){var w=m!==null?m.key:null;if(typeof b=="string"&&b!==""||typeof b=="number"||typeof b=="bigint")return w!==null?null:l(g,m,""+b,y);if(typeof b=="object"&&b!==null){switch(b.$$typeof){case Iu:return b.key===w?s(g,m,b,y):null;case ds:return b.key===w?u(g,m,b,y):null;case Zr:return b=qo(b),d(g,m,b,y)}if(ps(b)||os(b))return w!==null?null:c(g,m,b,y,null);if(typeof b.then=="function")return d(g,m,Qu(b),y);if(b.$$typeof===Fa)return d(g,m,Zu(g,b),y);Pu(g,b)}return null}function h(g,m,b,y,w){if(typeof y=="string"&&y!==""||typeof y=="number"||typeof y=="bigint")return g=g.get(b)||null,l(m,g,""+y,w);if(typeof y=="object"&&y!==null){switch(y.$$typeof){case Iu:return g=g.get(y.key===null?b:y.key)||null,s(m,g,y,w);case ds:return g=g.get(y.key===null?b:y.key)||null,u(m,g,y,w);case Zr:return y=qo(y),h(g,m,b,y,w)}if(ps(y)||os(y))return g=g.get(b)||null,c(m,g,y,w,null);if(typeof y.then=="function")return h(g,m,b,Qu(y),w);if(y.$$typeof===Fa)return h(g,m,b,Zu(m,y),w);Pu(m,y)}return null}function f(g,m,b,y){for(var w=null,k=null,T=m,B=m=0,O=null;T!==null&&B<b.length;B++){T.index>B?(O=T,T=null):O=T.sibling;var E=d(g,T,b[B],y);if(E===null){T===null&&(T=O);break}e&&T&&E.alternate===null&&t(g,T),m=o(E,m,B),k===null?w=E:k.sibling=E,k=E,T=O}if(B===b.length)return n(g,T),re&&vr(g,B),w;if(T===null){for(;B<b.length;B++)T=p(g,b[B],y),T!==null&&(m=o(T,m,B),k===null?w=T:k.sibling=T,k=T);return re&&vr(g,B),w}for(T=a(T);B<b.length;B++)O=h(T,g,B,b[B],y),O!==null&&(e&&(E=O.alternate,E!==null&&T.delete(E.key===null?B:E.key)),m=o(O,m,B),k===null?w=O:k.sibling=O,k=O);return e&&T.forEach(function(H){return t(g,H)}),re&&vr(g,B),w}function x(g,m,b,y){if(b==null)throw Error(z(151));for(var w=null,k=null,T=m,B=m=0,O=null,E=b.next();T!==null&&!E.done;B++,E=b.next()){T.index>B?(O=T,T=null):O=T.sibling;var H=d(g,T,E.value,y);if(H===null){T===null&&(T=O);break}e&&T&&H.alternate===null&&t(g,T),m=o(H,m,B),k===null?w=H:k.sibling=H,k=H,T=O}if(E.done)return n(g,T),re&&vr(g,B),w;if(T===null){for(;!E.done;B++,E=b.next())E=p(g,E.value,y),E!==null&&(m=o(E,m,B),k===null?w=E:k.sibling=E,k=E);return re&&vr(g,B),w}for(T=a(T);!E.done;B++,E=b.next())E=h(T,g,B,E.value,y),E!==null&&(e&&(O=E.alternate,O!==null&&T.delete(O.key===null?B:O.key)),m=o(E,m,B),k===null?w=E:k.sibling=E,k=E);return e&&T.forEach(function($){return t(g,$)}),re&&vr(g,B),w}function v(g,m,b,y){if(typeof b=="object"&&b!==null&&b.type===Fi&&b.key===null&&b.props.ref===void 0&&(b=b.props.children),typeof b=="object"&&b!==null){switch(b.$$typeof){case Iu:e:{for(var w=b.key;m!==null;){if(m.key===w){if(w=b.type,w===Fi){if(m.tag===7){n(g,m.sibling),y=r(m,b.props.children),Vr(y,b),y.return=g,g=y;break e}}else if(m.elementType===w||typeof w=="object"&&w!==null&&w.$$typeof===Zr&&qo(w)===m.type){n(g,m.sibling),y=r(m,b.props),Vr(y,b),y.return=g,g=y;break e}n(g,m);break}else t(g,m);m=m.sibling}b.type===Fi?(y=Qo(b.props.children,g.mode,y,b.key),Vr(y,b),y.return=g,g=y):(y=pc(b.type,b.key,b.props,null,g.mode,y),Vr(y,b),y.return=g,g=y)}return i(g);case ds:e:{for(w=b.key;m!==null;){if(m.key===w)if(m.tag===4&&m.stateNode.containerInfo===b.containerInfo&&m.stateNode.implementation===b.implementation){n(g,m.sibling),y=r(m,b.children||[]),y.return=g,g=y;break e}else{n(g,m);break}else t(g,m);m=m.sibling}y=ph(b,g.mode,y),y.return=g,g=y}return i(g);case Zr:return b=qo(b),v(g,m,b,y)}if(ps(b))return f(g,m,b,y);if(os(b)){if(w=os(b),typeof w!="function")throw Error(z(150));return b=w.call(b),x(g,m,b,y)}if(typeof b.then=="function")return v(g,m,Qu(b),y);if(b.$$typeof===Fa)return v(g,m,Zu(g,b),y);Pu(g,b)}return typeof b=="string"&&b!==""||typeof b=="number"||typeof b=="bigint"?(b=""+b,m!==null&&m.tag===6?(n(g,m.sibling),y=r(m,b),y.return=g,g=y):(n(g,m),y=dh(b,g.mode,y),y.return=g,g=y),i(g)):n(g,m)}return function(g,m,b,y){try{Ls=0;var w=v(g,m,b,y);return ul=null,w}catch(T){if(T===Rl||T===cd)throw T;var k=Cn(29,T,null,g.mode);return k.lanes=y,k.return=g,k}}}var ri=tv(!0),nv=tv(!1),Qr=!1;function ib(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,lanes:0,hiddenCallbacks:null},callbacks:null}}function Jh(e,t){e=e.updateQueue,t.updateQueue===e&&(t.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,callbacks:null})}function io(e){return{lane:e,tag:0,payload:null,callback:null,next:null}}function lo(e,t,n){var a=e.updateQueue;if(a===null)return null;if(a=a.shared,(ye&2)!==0){var r=a.pending;return r===null?t.next=t:(t.next=r.next,r.next=t),a.pending=t,t=zc(e),K0(e,null,n),t}return sd(e,a,t,n),zc(e)}function vs(e,t,n){if(t=t.updateQueue,t!==null&&(t=t.shared,(n&4194048)!==0)){var a=t.lanes;a&=e.pendingLanes,n|=a,t.lanes=n,y0(e,n)}}function fh(e,t){var n=e.updateQueue,a=e.alternate;if(a!==null&&(a=a.updateQueue,n===a)){var r=null,o=null;if(n=n.firstBaseUpdate,n!==null){do{var i={lane:n.lane,tag:n.tag,payload:n.payload,callback:null,next:null};o===null?r=o=i:o=o.next=i,n=n.next}while(n!==null);o===null?r=o=t:o=o.next=t}else r=o=t;n={baseState:a.baseState,firstBaseUpdate:r,lastBaseUpdate:o,shared:a.shared,callbacks:a.callbacks},e.updateQueue=n;return}e=n.lastBaseUpdate,e===null?n.firstBaseUpdate=t:e.next=t,n.lastBaseUpdate=t}var ef=!1;function ws(){if(ef){var e=sl;if(e!==null)throw e}}function ks(e,t,n,a){ef=!1;var r=e.updateQueue;Qr=!1;var o=r.firstBaseUpdate,i=r.lastBaseUpdate,l=r.shared.pending;if(l!==null){r.shared.pending=null;var s=l,u=s.next;s.next=null,i===null?o=u:i.next=u,i=s;var c=e.alternate;c!==null&&(c=c.updateQueue,l=c.lastBaseUpdate,l!==i&&(l===null?c.firstBaseUpdate=u:l.next=u,c.lastBaseUpdate=s))}if(o!==null){var p=r.baseState;i=0,c=u=s=null,l=o;do{var d=l.lane&-536870913,h=d!==l.lane;if(h?(de&d)===d:(a&d)===d){d!==0&&d===ai&&(ef=!0),c!==null&&(c=c.next={lane:0,tag:l.tag,payload:l.payload,callback:null,next:null});e:{var f=e,x=l;d=t;var v=n;switch(x.tag){case 1:if(f=x.payload,typeof f=="function"){p=f.call(v,p,d);break e}p=f;break e;case 3:f.flags=f.flags&-65537|128;case 0:if(f=x.payload,d=typeof f=="function"?f.call(v,p,d):f,d==null)break e;p=Oe({},p,d);break e;case 2:Qr=!0}}d=l.callback,d!==null&&(e.flags|=64,h&&(e.flags|=8192),h=r.callbacks,h===null?r.callbacks=[d]:h.push(d))}else h={lane:d,tag:l.tag,payload:l.payload,callback:l.callback,next:null},c===null?(u=c=h,s=p):c=c.next=h,i|=d;if(l=l.next,l===null){if(l=r.shared.pending,l===null)break;h=l,l=h.next,h.next=null,r.lastBaseUpdate=h,r.shared.pending=null}}while(!0);c===null&&(s=p),r.baseState=s,r.firstBaseUpdate=u,r.lastBaseUpdate=c,o===null&&(r.shared.lanes=0),yo|=i,e.lanes=i,e.memoizedState=p}}function av(e,t){if(typeof e!="function")throw Error(z(191,e));e.call(t)}function rv(e,t){var n=e.callbacks;if(n!==null)for(e.callbacks=null,e=0;e<n.length;e++)av(n[e],t)}var go=tr(null),$c=tr(0);function ty(e,t){e=Mr,He($c,e),He(go,t),Mr=e|t.baseLanes}function tf(){He($c,Mr),He(go,go.current)}function lb(){Mr=$c.current,$t(go),$t($c)}var It=tr(null),Pt=null;function so(e){var t=e.alternate;He(Ut,Ut.current&1),He(It,e),Pt===null&&(t===null||go.current!==null||t.memoizedState!==null)&&(Pt=e)}function nf(e){He(Ut,Ut.current),He(It,e),Pt===null&&(Pt=e)}function ov(e){e.tag===22?(He(Ut,Ut.current),He(It,e),Pt===null&&(Pt=e)):uo()}function uo(){He(Ut,Ut.current),He(It,It.current)}function Un(e){$t(It),Pt===e&&(Pt=null),$t(Ut)}var Ut=tr(0);function Ds(e,t){He(It,It.current),He(Ut,t)}function sb(e){$t(Ut),$t(It),Pt===e&&(Pt=null)}function Uc(e){for(var t=e;t!==null;){if(t.tag===13){var n=t.memoizedState;if(n!==null&&(n=n.dehydrated,n===null||Hf(n)||Lb(n)))return t}else if(t.tag===19&&t.memoizedProps.revealOrder!=="independent"){if((t.flags&128)!==0)return t}else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return null;t=t.return}t.sibling.return=t.return,t=t.sibling}return null}var Ar=0,ae=null,Ee=null,st=null,jc=!1,cl=!1,oi=!1,Ic=0,Hs=0,dl=null,FC=0;function Je(){throw Error(z(321))}function ub(e,t){if(t===null)return!1;for(var n=0;n<t.length&&n<e.length;n++)if(!Vn(e[n],t[n]))return!1;return!0}function cb(e,t,n,a,r,o){return Ar=o,ae=t,t.memoizedState=null,t.updateQueue=null,t.lanes=0,W.H=e===null||e.memoizedState===null?Dv:Hv,oi=!1,o=n(a,r),oi=!1,cl&&(o=lv(t,n,a,r)),iv(e),o}function iv(e){W.H=Yc;var t=Ee!==null&&Ee.next!==null;if(Ar=0,st=Ee=ae=null,jc=!1,Hs=0,dl=null,t)throw Error(z(300));e===null||ct||(e=e.dependencies,e!==null&&Dc(e)&&(ct=!0))}function lv(e,t,n,a){ae=e;var r=0;do{if(cl&&(dl=null),Hs=0,cl=!1,25<=r)throw Error(z(301));if(r+=1,st=Ee=null,e.updateQueue!=null){var o=e.updateQueue;o.lastEffect=null,o.events=null,o.stores=null,o.memoCache!=null&&(o.memoCache.index=0)}W.H=n6,o=t(n,a)}while(cl);return o}function ZC(){var e=W.H,t=e.useState()[0];return t=typeof t.then=="function"?Ws(t):t,e=e.useState()[0],(Ee!==null?Ee.memoizedState:null)!==e&&(ae.flags|=1024),t}function db(){var e=Ic!==0;return Ic=0,e}function pb(e,t,n){t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~n}function hb(e){if(jc){for(e=e.memoizedState;e!==null;){var t=e.queue;t!==null&&(t.pending=null),e=e.next}jc=!1}Ar=0,st=Ee=ae=null,cl=!1,Hs=Ic=0,dl=null}function pn(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return st===null?ae.memoizedState=st=e:st=st.next=e,st}function it(){if(Ee===null){var e=ae.alternate;e=e!==null?e.memoizedState:null}else e=Ee.next;var t=st===null?ae.memoizedState:st.next;if(t!==null)st=t,Ee=e;else{if(e===null)throw ae.alternate===null?Error(z(467)):Error(z(310));Ee=e,e={memoizedState:Ee.memoizedState,baseState:Ee.baseState,baseQueue:Ee.baseQueue,queue:Ee.queue,next:null},st===null?ae.memoizedState=st=e:st=st.next=e}return st}function dd(){return{lastEffect:null,events:null,stores:null,memoCache:null}}function Ws(e){var t=Hs;return Hs+=1,dl===null&&(dl=[]),e=ev(dl,e,t),t=ae,(st===null?t.memoizedState:st.next)===null&&(t=t.alternate,W.H=t===null||t.memoizedState===null?Dv:Hv),e}function pd(e){if(e!==null&&typeof e=="object"){if(typeof e.then=="function")return Ws(e);if(e.$$typeof===RA)return;if(e.$$typeof===Fa)return Ht(e)}throw Error(z(438,String(e)))}function fb(e){var t=null,n=ae.updateQueue;if(n!==null&&(t=n.memoCache),t==null){var a=ae.alternate;a!==null&&(a=a.updateQueue,a!==null&&(a=a.memoCache,a!=null&&(t={data:a.data.map(function(r){return r.slice()}),index:0})))}if(t==null&&(t={data:[],index:0}),n===null&&(n=dd(),ae.updateQueue=n),n.memoCache=t,n=t.data[t.index],n===void 0)for(n=t.data[t.index]=Array(e),a=0;a<e;a++)n[a]=MA;return t.index++,n}function Cr(e,t){return typeof t=="function"?t(e):t}function bc(e){var t=it();return bb(t,Ee,e)}function bb(e,t,n){var a=e.queue;if(a===null)throw Error(z(311));a.lastRenderedReducer=n;var r=e.baseQueue,o=a.pending;if(o!==null){if(r!==null){var i=r.next;r.next=o.next,o.next=i}t.baseQueue=r=o,a.pending=null}if(o=e.baseState,r===null)e.memoizedState=o;else{t=r.next;var l=i=null,s=null,u=t,c=!1;do{var p=u.lane&-536870913;if(p!==u.lane?(de&p)===p:(Ar&p)===p){var d=u.revertLane;if(d===0)s!==null&&(s=s.next={lane:0,revertLane:0,gesture:null,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null}),p===ai&&(c=!0);else if((Ar&d)===d){u=u.next,d===ai&&(c=!0);continue}else p={lane:0,revertLane:u.revertLane,gesture:null,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null},s===null?(l=s=p,i=o):s=s.next=p,ae.lanes|=d,yo|=d;p=u.action,oi&&n(o,p),o=u.hasEagerState?u.eagerState:n(o,p)}else d={lane:p,revertLane:u.revertLane,gesture:u.gesture,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null},s===null?(l=s=d,i=o):s=s.next=d,ae.lanes|=p,yo|=p;u=u.next}while(u!==null&&u!==t);if(s===null?i=o:s.next=l,!Vn(o,e.memoizedState)&&(ct=!0,c&&(n=sl,n!==null)))throw n;e.memoizedState=o,e.baseState=i,e.baseQueue=s,a.lastRenderedState=o}return r===null&&(a.lanes=0),[e.memoizedState,a.dispatch]}function bh(e){var t=it(),n=t.queue;if(n===null)throw Error(z(311));n.lastRenderedReducer=e;var a=n.dispatch,r=n.pending,o=t.memoizedState;if(r!==null){n.pending=null;var i=r=r.next;do o=e(o,i.action),i=i.next;while(i!==r);Vn(o,t.memoizedState)||(ct=!0),t.memoizedState=o,t.baseQueue===null&&(t.baseState=o),n.lastRenderedState=o}return[o,a]}function sv(e,t,n){var a=ae,r=it(),o=re;if(o){if(n===void 0)throw Error(z(407));n=n()}else n=t();var i=!Vn((Ee||r).memoizedState,n);if(i&&(r.memoizedState=n,ct=!0),r=r.queue,mb(dv.bind(null,a,r,e),[e]),e=r.getSnapshot!==t||i||st!==null&&(st.memoizedState.tag&1)!==0,xl(e?9:8,{destroy:void 0},cv.bind(null,a,r,n,t),null),e){if(a.flags|=2048,Be===null)throw Error(z(349));o||(Ar&127)!==0||uv(a,t,n)}return n}function uv(e,t,n){e.flags|=16384,e={getSnapshot:t,value:n},t=ae.updateQueue,t===null?(t=dd(),ae.updateQueue=t,t.stores=[e]):(n=t.stores,n===null?t.stores=[e]:n.push(e))}function cv(e,t,n,a){t.value=n,t.getSnapshot=a,pv(t)&&hv(e)}function dv(e,t,n){return n(function(){pv(t)&&hv(e)})}function pv(e){var t=e.getSnapshot;e=e.value;try{var n=t();return!Vn(e,n)}catch{return!0}}function hv(e){var t=di(e,2);t!==null&&En(t,e,2)}function af(e){var t=pn();if(typeof e=="function"){var n=e;if(e=n(),oi){Wr(!0);try{n()}finally{Wr(!1)}}}return t.memoizedState=t.baseState=e,t.queue={pending:null,lanes:0,dispatch:null,lastRenderedReducer:Cr,lastRenderedState:e},t}function fv(e,t,n,a){return e.baseState=n,bb(e,Ee,typeof a=="function"?a:Cr)}function QC(e,t,n,a,r){if(fd(e))throw Error(z(485));if(e=t.action,e!==null){var o={payload:r,action:e,next:null,isTransition:!0,status:"pending",value:null,reason:null,listeners:[],then:function(i){o.listeners.push(i)}};W.T!==null?n(!0):o.isTransition=!1,a(o),n=t.pending,n===null?(o.next=t.pending=o,bv(t,o)):(o.next=n.next,t.pending=n.next=o)}}function bv(e,t){var n=t.action,a=t.payload,r=e.state;if(t.isTransition){var o=W.T,i={};i.types=o!==null?o.types:null,W.T=i;try{var l=n(r,a),s=W.S;s!==null&&s(i,l),ny(e,t,l)}catch(u){rf(e,t,u)}finally{o!==null&&i.types!==null&&(o.types=i.types),W.T=o}}else try{o=n(r,a),ny(e,t,o)}catch(u){rf(e,t,u)}}function ny(e,t,n){n!==null&&typeof n=="object"&&typeof n.then=="function"?n.then(function(a){ay(e,t,a)},function(a){return rf(e,t,a)}):ay(e,t,n)}function ay(e,t,n){t.status="fulfilled",t.value=n,mv(t),e.state=n,t=e.pending,t!==null&&(n=t.next,n===t?e.pending=null:(n=n.next,t.next=n,bv(e,n)))}function rf(e,t,n){var a=e.pending;if(e.pending=null,a!==null){a=a.next;do t.status="rejected",t.reason=n,mv(t),t=t.next;while(t!==a)}e.action=null}function mv(e){e=e.listeners;for(var t=0;t<e.length;t++)(0,e[t])()}function gv(e,t){return t}function ry(e,t){if(re){var n=Be.formState;if(n!==null){e:{var a=ae;if(re){if(De){t:{for(var r=De,o=oa;r.nodeType!==8;){if(!o){r=null;break t}if(r=ia(r.nextSibling),r===null){r=null;break t}}o=r.data,r=o==="F!"||o==="F"?r:null}if(r){De=ia(r.nextSibling),a=r.data==="F!";break e}}mo(a)}a=!1}a&&(t=n[0])}}return n=pn(),n.memoizedState=n.baseState=t,a={pending:null,lanes:0,dispatch:null,lastRenderedReducer:gv,lastRenderedState:t},n.queue=a,n=zv.bind(null,ae,a),a.dispatch=n,a=af(!1),o=vb.bind(null,ae,!1,a.queue),a=pn(),r={state:t,dispatch:null,action:e,pending:null},a.queue=r,n=QC.bind(null,ae,r,o,n),r.dispatch=n,a.memoizedState=e,[t,n,!1]}function oy(e){var t=it();return xv(t,Ee,e)}function xv(e,t,n){if(t=bb(e,t,gv)[0],e=bc(Cr)[0],typeof t=="object"&&t!==null&&typeof t.then=="function")try{var a=Ws(t)}catch(i){throw i===Rl?cd:i}else a=t;t=it();var r=t.queue,o=r.dispatch;return n!==t.memoizedState&&(ae.flags|=2048,xl(9,{destroy:void 0},PC.bind(null,r,n),null)),[a,o,e]}function PC(e,t){e.action=t}function iy(e){var t=it(),n=Ee;if(n!==null)return xv(t,n,e);it(),t=t.memoizedState,n=it();var a=n.queue.dispatch;return n.memoizedState=e,[t,a,!1]}function xl(e,t,n,a){return e={tag:e,create:n,deps:a,inst:t,next:null},t=ae.updateQueue,t===null&&(t=dd(),ae.updateQueue=t),n=t.lastEffect,n===null?t.lastEffect=e.next=e:(a=n.next,n.next=e,e.next=a,t.lastEffect=e),e}function yv(){return it().memoizedState}function mc(e,t,n,a){var r=pn();ae.flags|=e,r.memoizedState=xl(1|t,{destroy:void 0},n,a===void 0?null:a)}function hd(e,t,n,a){var r=it();a=a===void 0?null:a;var o=r.memoizedState.inst;Ee!==null&&a!==null&&ub(a,Ee.memoizedState.deps)?r.memoizedState=xl(t,o,n,a):(ae.flags|=e,r.memoizedState=xl(1|t,o,n,a))}function ly(e,t){mc(8390656,8,e,t)}function mb(e,t){hd(2048,8,e,t)}function WC(e){ae.flags|=4;var t=ae.updateQueue;if(t===null)t=dd(),ae.updateQueue=t,t.events=[e];else{var n=t.events;n===null?t.events=[e]:n.push(e)}}function vv(e){var t=it().memoizedState;return WC({ref:t,nextImpl:e}),function(){if((ye&2)!==0)throw Error(z(440));return t.impl.apply(void 0,arguments)}}function wv(e,t){return hd(4,2,e,t)}function kv(e,t){return hd(4,4,e,t)}function Sv(e,t){if(typeof t=="function"){e=e();var n=t(e);return function(){typeof n=="function"?n():t(null)}}if(t!=null)return e=e(),t.current=e,function(){t.current=null}}function Tv(e,t,n){n=n!=null?n.concat([e]):null,hd(4,4,Sv.bind(null,t,e),n)}function gb(){}function Nv(e,t){var n=it();t=t===void 0?null:t;var a=n.memoizedState;return t!==null&&ub(t,a[1])?a[0]:(n.memoizedState=[e,t],e)}function Av(e,t){var n=it();t=t===void 0?null:t;var a=n.memoizedState;if(t!==null&&ub(t,a[1]))return a[0];if(a=e(),oi){Wr(!0);try{e()}finally{Wr(!1)}}return n.memoizedState=[a,t],a}function xb(e,t,n){return n===void 0||(Ar&1073741824)!==0&&(de&261930)===0?e.memoizedState=t:(e.memoizedState=n,e=x1(),ae.lanes|=e,yo|=e,n)}function Cv(e,t,n,a){return Vn(n,t)?n:go.current!==null?(e=xb(e,n,a),Vn(e,t)||(ct=!0),e):(Ar&106)===0||(Ar&1073741824)!==0&&(de&261930)===0?(ct=!0,e.memoizedState=n):(e=x1(),ae.lanes|=e,yo|=e,t)}function Ev(e,t,n,a,r){var o=ve.p;ve.p=o!==0&&8>o?o:8;var i=W.T,l={};l.types=i!==null?i.types:null,W.T=l,vb(e,!1,t,n);try{var s=r(),u=W.S;if(u!==null&&u(l,s),s!==null&&typeof s=="object"&&typeof s.then=="function"){var c=KC(s,a);Ss(e,t,c,qn(e))}else Ss(e,t,a,qn(e))}catch(p){Ss(e,t,{then:function(){},status:"rejected",reason:p},qn())}finally{ve.p=o,i!==null&&l.types!==null&&(i.types=l.types),W.T=i}}function JC(){}function of(e,t,n,a){if(e.tag!==5)throw Error(z(476));var r=Mv(e).queue;Ev(e,r,t,Zo,n===null?JC:function(){return Rv(e),n(a)})}function Mv(e){var t=e.memoizedState;if(t!==null)return t;t={memoizedState:Zo,baseState:Zo,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:Cr,lastRenderedState:Zo},next:null};var n={};return t.next={memoizedState:n,baseState:n,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:Cr,lastRenderedState:n},next:null},e.memoizedState=t,e=e.alternate,e!==null&&(e.memoizedState=t),t}function Rv(e){var t=Mv(e);t.next===null&&(t=e.alternate.memoizedState),Ss(e,t.next.queue,{},qn())}function yb(){return Ht(Nl)}function Bv(){return it().memoizedState}function Ov(){return it().memoizedState}function e6(e){for(var t=e.return;t!==null;){switch(t.tag){case 24:case 3:var n=qn();e=io(n);var a=lo(t,e,n);a!==null&&(En(a,t,n),vs(a,t,n)),t={cache:ab()},e.payload=t;return}t=t.return}}function t6(e,t,n){var a=qn();n={lane:a,revertLane:0,gesture:null,action:n,hasEagerState:!1,eagerState:null,next:null},fd(e)?_v(t,n):(n=eb(e,t,n,a),n!==null&&(En(n,e,a),Lv(n,t,a)))}function zv(e,t,n){var a=qn();Ss(e,t,n,a)}function Ss(e,t,n,a){var r={lane:a,revertLane:0,gesture:null,action:n,hasEagerState:!1,eagerState:null,next:null};if(fd(e))_v(t,r);else{var o=e.alternate;if(e.lanes===0&&(o===null||o.lanes===0)&&(o=t.lastRenderedReducer,o!==null))try{var i=t.lastRenderedState,l=o(i,n);if(r.hasEagerState=!0,r.eagerState=l,Vn(l,i))return sd(e,t,r,0),Be===null&&ld(),!1}catch{}if(n=eb(e,t,r,a),n!==null)return En(n,e,a),Lv(n,t,a),!0}return!1}function vb(e,t,n,a){if(a={lane:2,revertLane:Bb(),gesture:null,action:a,hasEagerState:!1,eagerState:null,next:null},fd(e)){if(t)throw Error(z(479))}else t=eb(e,n,a,2),t!==null&&En(t,e,2)}function fd(e){var t=e.alternate;return e===ae||t!==null&&t===ae}function _v(e,t){cl=jc=!0;var n=e.pending;n===null?t.next=t:(t.next=n.next,n.next=t),e.pending=t}function Lv(e,t,n){if((n&4194048)!==0){var a=t.lanes;a&=e.pendingLanes,n|=a,t.lanes=n,y0(e,n)}}var Yc={readContext:Ht,use:pd,useCallback:Je,useContext:Je,useEffect:Je,useImperativeHandle:Je,useLayoutEffect:Je,useInsertionEffect:Je,useMemo:Je,useReducer:Je,useRef:Je,useState:Je,useDebugValue:Je,useDeferredValue:Je,useTransition:Je,useSyncExternalStore:Je,useId:Je,useHostTransitionStatus:Je,useFormState:Je,useActionState:Je,useOptimistic:Je,useMemoCache:Je,useCacheRefresh:Je,useEffectEvent:Je},Dv={readContext:Ht,use:pd,useCallback:function(e,t){return pn().memoizedState=[e,t===void 0?null:t],e},useContext:Ht,useEffect:ly,useImperativeHandle:function(e,t,n){n=n!=null?n.concat([e]):null,mc(4194308,4,Sv.bind(null,t,e),n)},useLayoutEffect:function(e,t){return mc(4194308,4,e,t)},useInsertionEffect:function(e,t){mc(4,2,e,t)},useMemo:function(e,t){var n=pn();t=t===void 0?null:t;var a=e();if(oi){Wr(!0);try{e()}finally{Wr(!1)}}return n.memoizedState=[a,t],a},useReducer:function(e,t,n){var a=pn();if(n!==void 0){var r=n(t);if(oi){Wr(!0);try{n(t)}finally{Wr(!1)}}}else r=t;return a.memoizedState=a.baseState=r,e={pending:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:r},a.queue=e,e=e.dispatch=t6.bind(null,ae,e),[a.memoizedState,e]},useRef:function(e){var t=pn();return e={current:e},t.memoizedState=e},useState:function(e){e=af(e);var t=e.queue,n=zv.bind(null,ae,t);return t.dispatch=n,[e.memoizedState,n]},useDebugValue:gb,useDeferredValue:function(e,t){var n=pn();return xb(n,e,t)},useTransition:function(){var e=af(!1);return e=Ev.bind(null,ae,e.queue,!0,!1),pn().memoizedState=e,[!1,e]},useSyncExternalStore:function(e,t,n){var a=ae,r=pn();if(re){if(n===void 0)throw Error(z(407));n=n()}else{if(n=t(),Be===null)throw Error(z(349));(de&127)!==0||uv(a,t,n)}r.memoizedState=n;var o={value:n,getSnapshot:t};return r.queue=o,ly(dv.bind(null,a,o,e),[e]),a.flags|=2048,xl(9,{destroy:void 0},cv.bind(null,a,o,n,t),null),n},useId:function(){var e=pn(),t=Be.identifierPrefix;if(re){var n=Pa,a=Qa;n=(a&~(1<<32-Xn(a)-1)).toString(32)+n,t="_"+t+"R_"+n,n=Ic++,0<n&&(t+="H"+n.toString(32)),t+="_"}else n=FC++,t="_"+t+"r_"+n.toString(32)+"_";return e.memoizedState=t},useHostTransitionStatus:yb,useFormState:ry,useActionState:ry,useOptimistic:function(e){var t=pn();t.memoizedState=t.baseState=e;var n={pending:null,lanes:0,dispatch:null,lastRenderedReducer:null,lastRenderedState:null};return t.queue=n,t=vb.bind(null,ae,!0,n),n.dispatch=t,[e,t]},useMemoCache:fb,useCacheRefresh:function(){return pn().memoizedState=e6.bind(null,ae)},useEffectEvent:function(e){var t=pn(),n={impl:e};return t.memoizedState=n,function(){if((ye&2)!==0)throw Error(z(440));return n.impl.apply(void 0,arguments)}}},Hv={readContext:Ht,use:pd,useCallback:Nv,useContext:Ht,useEffect:mb,useImperativeHandle:Tv,useInsertionEffect:wv,useLayoutEffect:kv,useMemo:Av,useReducer:bc,useRef:yv,useState:function(){return bc(Cr)},useDebugValue:gb,useDeferredValue:function(e,t){var n=it();return Cv(n,Ee.memoizedState,e,t)},useTransition:function(){var e=bc(Cr)[0],t=it().memoizedState;return[typeof e=="boolean"?e:Ws(e),t]},useSyncExternalStore:sv,useId:Bv,useHostTransitionStatus:yb,useFormState:oy,useActionState:oy,useOptimistic:function(e,t){var n=it();return fv(n,Ee,e,t)},useMemoCache:fb,useCacheRefresh:Ov,useEffectEvent:vv},n6={readContext:Ht,use:pd,useCallback:Nv,useContext:Ht,useEffect:mb,useImperativeHandle:Tv,useInsertionEffect:wv,useLayoutEffect:kv,useMemo:Av,useReducer:bh,useRef:yv,useState:function(){return bh(Cr)},useDebugValue:gb,useDeferredValue:function(e,t){var n=it();return Ee===null?xb(n,e,t):Cv(n,Ee.memoizedState,e,t)},useTransition:function(){var e=bh(Cr)[0],t=it().memoizedState;return[typeof e=="boolean"?e:Ws(e),t]},useSyncExternalStore:sv,useId:Bv,useHostTransitionStatus:yb,useFormState:iy,useActionState:iy,useOptimistic:function(e,t){var n=it();return Ee!==null?fv(n,Ee,e,t):(n.baseState=e,[e,n.queue.dispatch])},useMemoCache:fb,useCacheRefresh:Ov,useEffectEvent:vv};function mh(e,t,n,a){t=e.memoizedState,n=n(a,t),n=n==null?t:Oe({},t,n),e.memoizedState=n,e.lanes===0&&(e.updateQueue.baseState=n)}var lf={enqueueSetState:function(e,t,n){e=e._reactInternals;var a=qn(),r=io(a);r.payload=t,n!=null&&(r.callback=n),t=lo(e,r,a),t!==null&&(En(t,e,a),vs(t,e,a))},enqueueReplaceState:function(e,t,n){e=e._reactInternals;var a=qn(),r=io(a);r.tag=1,r.payload=t,n!=null&&(r.callback=n),t=lo(e,r,a),t!==null&&(En(t,e,a),vs(t,e,a))},enqueueForceUpdate:function(e,t){e=e._reactInternals;var n=qn(),a=io(n);a.tag=2,t!=null&&(a.callback=t),t=lo(e,a,n),t!==null&&(En(t,e,n),vs(t,e,n))}};function sy(e,t,n,a,r,o,i){return e=e.stateNode,typeof e.shouldComponentUpdate=="function"?e.shouldComponentUpdate(a,o,i):t.prototype&&t.prototype.isPureReactComponent?!Os(n,a)||!Os(r,o):!0}function uy(e,t,n,a){e=t.state,typeof t.componentWillReceiveProps=="function"&&t.componentWillReceiveProps(n,a),typeof t.UNSAFE_componentWillReceiveProps=="function"&&t.UNSAFE_componentWillReceiveProps(n,a),t.state!==e&&lf.enqueueReplaceState(t,t.state,null)}function ii(e,t){var n=t;if("ref"in t){n={};for(var a in t)a!=="ref"&&(n[a]=t[a])}if(e=e.defaultProps){n===t&&(n=Oe({},n));for(var r in e)n[r]===void 0&&(n[r]=e[r])}return n}function $v(e){Oc(e)}function Uv(e){console.error(e)}function jv(e){Oc(e)}function Gc(e,t){try{var n=e.onUncaughtError;n(t.value,{componentStack:t.stack})}catch(a){setTimeout(function(){throw a})}}function cy(e,t,n){try{var a=e.onCaughtError;a(n.value,{componentStack:n.stack,errorBoundary:t.tag===1?t.stateNode:null})}catch(r){setTimeout(function(){throw r})}}function sf(e,t,n){return n=io(n),n.tag=3,n.payload={element:null},n.callback=function(){Gc(e,t)},n}function Iv(e){return e=io(e),e.tag=3,e}function Yv(e,t,n,a){var r=n.type.getDerivedStateFromError;if(typeof r=="function"){var o=a.value;e.payload=function(){return r(o)},e.callback=function(){cy(t,n,a)}}var i=n.stateNode;i!==null&&typeof i.componentDidCatch=="function"&&(e.callback=function(){cy(t,n,a),typeof r!="function"&&(co===null?co=new Set([this]):co.add(this));var l=a.stack;this.componentDidCatch(a.value,{componentStack:l!==null?l:""})})}function a6(e,t,n,a,r){if(n.flags|=32768,a!==null&&typeof a=="object"&&typeof a.then=="function"){if(t=n.alternate,t!==null&&ti(t,n,r,!0),n=It.current,n!==null){switch(n.tag){case 31:case 13:case 19:return Pt===null?Pc():n.alternate===null&&et===0&&(et=3),n.flags&=-257,n.flags|=65536,n.lanes=r,a===Hc?n.flags|=16384:(t=n.updateQueue,t===null?n.updateQueue=new Set([a]):t.add(a),Sh(e,a,r)),!1;case 22:return n.flags|=65536,a===Hc?n.flags|=16384:(t=n.updateQueue,t===null?(t={transitions:null,markerInstances:null,retryQueue:new Set([a])},n.updateQueue=t):(n=t.retryQueue,n===null?t.retryQueue=new Set([a]):n.add(a)),Sh(e,a,r)),!1}throw Error(z(435,n.tag))}return Sh(e,a,r),Pc(),!1}if(re)return t=It.current,t!==null?((t.flags&65536)===0&&(t.flags|=256),t.flags|=65536,t.lanes=r,a!==Zh&&(e=Error(z(422),{cause:a}),_s(ra(e,n)))):(a!==Zh&&(t=Error(z(423),{cause:a}),_s(ra(t,n))),e=e.current.alternate,e.flags|=65536,r&=-r,e.lanes|=r,a=ra(a,n),r=sf(e.stateNode,a,r),fh(e,r),et!==4&&(et=2)),!1;var o=Error(z(520),{cause:a});if(o=ra(o,n),Cs===null?Cs=[o]:Cs.push(o),et!==4&&(et=2),t===null)return!0;a=ra(a,n),n=t;do{switch(n.tag){case 3:return n.flags|=65536,e=r&-r,n.lanes|=e,e=sf(n.stateNode,a,e),fh(n,e),!1;case 1:if(t=n.type,o=n.stateNode,(n.flags&128)===0&&(typeof t.getDerivedStateFromError=="function"||o!==null&&typeof o.componentDidCatch=="function"&&(co===null||!co.has(o))))return n.flags|=65536,r&=-r,n.lanes|=r,r=Iv(r),Yv(r,e,n,a),fh(n,r),!1;break;case 22:if(n.memoizedState!==null)return n.flags|=65536,!1}n=n.return}while(n!==null);return!1}var wb=Error(z(461)),ct=!1;function mt(e,t,n,a){t.child=e===null?nv(t,null,n,a):ri(t,e.child,n,a)}function dy(e,t,n,a,r){n=n.render;var o=t.ref;if("ref"in a){var i={};for(var l in a)l!=="ref"&&(i[l]=a[l])}else i=a;return ni(t),a=cb(e,t,n,i,o,r),l=db(),e!==null&&!ct?(pb(e,t,r),Er(e,t,r)):(re&&l&&ud(t),t.flags|=1,mt(e,t,a,r),t.child)}function py(e,t,n,a,r){if(e===null){var o=n.type;return typeof o=="function"&&!tb(o)&&o.defaultProps===void 0&&n.compare===null?(t.tag=15,t.type=o,Gv(e,t,o,a,r)):(e=pc(n.type,null,a,t,t.mode,r),e.ref=t.ref,e.return=t,t.child=e)}if(o=e.child,!Sb(e,r)){var i=o.memoizedProps;if(n=n.compare,n=n!==null?n:Os,n(i,a)&&e.ref===t.ref)return Er(e,t,r)}return t.flags|=1,e=kr(o,a),e.ref=t.ref,e.return=t,t.child=e}function Gv(e,t,n,a,r){if(e!==null){var o=e.memoizedProps;if(Os(o,a)&&e.ref===t.ref)if(ct=!1,t.pendingProps=a=o,Sb(e,r))(e.flags&131072)!==0&&(ct=!0);else return t.lanes=e.lanes,Er(e,t,r)}return uf(e,t,n,a,r)}function Xv(e,t,n,a){var r=a.children,o=e!==null?e.memoizedState:null;if(e===null&&t.stateNode===null&&(t.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),a.mode==="hidden"){if((t.flags&128)!==0){if(o=o!==null?o.baseLanes|n:n,e!==null){for(a=t.child=e.child,r=0;a!==null;)r=r|a.lanes|a.childLanes,a=a.sibling;a=r&~o}else a=0,t.child=null;return hy(e,t,o,n,a)}if((n&536870912)!==0)t.memoizedState={baseLanes:0,cachePool:null},e!==null&&fc(t,o!==null?o.cachePool:null),o!==null?ty(t,o):tf(),ov(t);else return a=t.lanes=536870912,hy(e,t,o!==null?o.baseLanes|n:n,n,a)}else o!==null?(fc(t,o.cachePool),ty(t,o),uo(),t.memoizedState=null):(e!==null&&fc(t,null),tf(),uo());return mt(e,t,r,n),t.child}function Ts(e,t){return e!==null&&e.tag===22||t.stateNode!==null||(t.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),t.sibling}function hy(e,t,n,a,r){var o=rb();return o=o===null?null:{parent:ut._currentValue,pool:o},t.memoizedState={baseLanes:n,cachePool:o},e!==null&&fc(t,null),tf(),ov(t),e!==null&&ti(e,t,a,!0),t.childLanes=r,null}function gc(e,t){return t=bd({mode:t.mode,children:t.children},e.mode),t.ref=e.ref,e.child=t,t.return=e,t}function fy(e,t,n){return ri(t,e.child,null,n),e=gc(t,t.pendingProps),e.flags|=2,Un(t),t.memoizedState=null,e}function r6(e,t,n){var a=t.pendingProps,r=(t.flags&128)!==0;if(t.flags&=-129,e===null){if(re){if(a.mode==="hidden")return e=gc(t,a),t.lanes=536870912,e.memoizedState={baseLanes:0,cachePool:null},Ts(null,e);if(nf(t),(e=De)?(e=X1(e,oa),e=e!==null&&e.data==="&"?e:null,e!==null&&(t.memoizedState={dehydrated:e,treeContext:bo!==null?{id:Qa,overflow:Pa}:null,retryLane:536870912,hydrationErrors:null},n=Z0(e),n.return=t,t.child=n,At=t,De=null)):e=null,e===null)throw mo(t);return t.lanes=536870912,null}return gc(t,a)}var o=e.memoizedState;if(o!==null){var i=o.dehydrated;if(nf(t),r)if(t.flags&256)t.flags&=-257,t=fy(e,t,n);else if(t.memoizedState!==null)t.child=e.child,t.flags|=128,t=null;else throw Error(z(558));else if(ct||ti(e,t,n,!1),r=(n&e.childLanes)!==0,ct||r){if(go.current===null){if(a=Be,a!==null&&(i=v0(a,n),i!==0&&i!==o.retryLane))throw o.retryLane=i,di(e,i),En(a,e,i),wb;Pc()}t=fy(e,t,n)}else e=o.treeContext,De=ia(i.nextSibling),At=t,re=!0,oo=null,oa=!1,e!==null&&P0(t,e),t=gc(t,a),t.flags|=134221824;return t}return e=kr(e.child,{mode:a.mode,children:a.children}),e.ref=t.ref,t.child=e,e.return=t,e}function Xi(e,t){var n=t.ref;if(n===null)e!==null&&e.ref!==null&&(t.flags|=4194816);else{if(typeof n!="function"&&typeof n!="object")throw Error(z(284));(e===null||e.ref!==n)&&(t.flags|=4194816)}}function uf(e,t,n,a,r){return ni(t),n=cb(e,t,n,a,void 0,r),a=db(),e!==null&&!ct?(pb(e,t,r),Er(e,t,r)):(re&&a&&ud(t),t.flags|=1,mt(e,t,n,r),t.child)}function by(e,t,n,a,r,o){return ni(t),t.updateQueue=null,n=lv(t,a,n,r),iv(e),a=db(),e!==null&&!ct?(pb(e,t,o),Er(e,t,o)):(re&&a&&ud(t),t.flags|=1,mt(e,t,n,o),t.child)}function my(e,t,n,a,r){if(ni(t),t.stateNode===null){var o=tl,i=n.contextType;typeof i=="object"&&i!==null&&(o=Ht(i)),o=new n(a,o),t.memoizedState=o.state!==null&&o.state!==void 0?o.state:null,o.updater=lf,t.stateNode=o,o._reactInternals=t,o=t.stateNode,o.props=a,o.state=t.memoizedState,o.refs={},ib(t),i=n.contextType,o.context=typeof i=="object"&&i!==null?Ht(i):tl,o.state=t.memoizedState,i=n.getDerivedStateFromProps,typeof i=="function"&&(mh(t,n,i,a),o.state=t.memoizedState),typeof n.getDerivedStateFromProps=="function"||typeof o.getSnapshotBeforeUpdate=="function"||typeof o.UNSAFE_componentWillMount!="function"&&typeof o.componentWillMount!="function"||(i=o.state,typeof o.componentWillMount=="function"&&o.componentWillMount(),typeof o.UNSAFE_componentWillMount=="function"&&o.UNSAFE_componentWillMount(),i!==o.state&&lf.enqueueReplaceState(o,o.state,null),ks(t,a,o,r),ws(),o.state=t.memoizedState),typeof o.componentDidMount=="function"&&(t.flags|=4194308),a=!0}else if(e===null){o=t.stateNode;var l=t.memoizedProps,s=ii(n,l);o.props=s;var u=o.context,c=n.contextType;i=tl,typeof c=="object"&&c!==null&&(i=Ht(c));var p=n.getDerivedStateFromProps;c=typeof p=="function"||typeof o.getSnapshotBeforeUpdate=="function",l=t.pendingProps!==l,c||typeof o.UNSAFE_componentWillReceiveProps!="function"&&typeof o.componentWillReceiveProps!="function"||(l||u!==i)&&uy(t,o,a,i),Qr=!1;var d=t.memoizedState;o.state=d,ks(t,a,o,r),ws(),u=t.memoizedState,l||d!==u||Qr?(typeof p=="function"&&(mh(t,n,p,a),u=t.memoizedState),(s=Qr||sy(t,n,s,a,d,u,i))?(c||typeof o.UNSAFE_componentWillMount!="function"&&typeof o.componentWillMount!="function"||(typeof o.componentWillMount=="function"&&o.componentWillMount(),typeof o.UNSAFE_componentWillMount=="function"&&o.UNSAFE_componentWillMount()),typeof o.componentDidMount=="function"&&(t.flags|=4194308)):(typeof o.componentDidMount=="function"&&(t.flags|=4194308),t.memoizedProps=a,t.memoizedState=u),o.props=a,o.state=u,o.context=i,a=s):(typeof o.componentDidMount=="function"&&(t.flags|=4194308),a=!1)}else{o=t.stateNode,Jh(e,t),i=t.memoizedProps,c=ii(n,i),o.props=c,p=t.pendingProps,d=o.context,u=n.contextType,s=tl,typeof u=="object"&&u!==null&&(s=Ht(u)),l=n.getDerivedStateFromProps,(u=typeof l=="function"||typeof o.getSnapshotBeforeUpdate=="function")||typeof o.UNSAFE_componentWillReceiveProps!="function"&&typeof o.componentWillReceiveProps!="function"||(i!==p||d!==s)&&uy(t,o,a,s),Qr=!1,d=t.memoizedState,o.state=d,ks(t,a,o,r),ws();var h=t.memoizedState;i!==p||d!==h||Qr||e!==null&&e.dependencies!==null&&Dc(e.dependencies)?(typeof l=="function"&&(mh(t,n,l,a),h=t.memoizedState),(c=Qr||sy(t,n,c,a,d,h,s)||e!==null&&e.dependencies!==null&&Dc(e.dependencies))?(u||typeof o.UNSAFE_componentWillUpdate!="function"&&typeof o.componentWillUpdate!="function"||(typeof o.componentWillUpdate=="function"&&o.componentWillUpdate(a,h,s),typeof o.UNSAFE_componentWillUpdate=="function"&&o.UNSAFE_componentWillUpdate(a,h,s)),typeof o.componentDidUpdate=="function"&&(t.flags|=4),typeof o.getSnapshotBeforeUpdate=="function"&&(t.flags|=1024)):(typeof o.componentDidUpdate!="function"||i===e.memoizedProps&&d===e.memoizedState||(t.flags|=4),typeof o.getSnapshotBeforeUpdate!="function"||i===e.memoizedProps&&d===e.memoizedState||(t.flags|=1024),t.memoizedProps=a,t.memoizedState=h),o.props=a,o.state=h,o.context=s,a=c):(typeof o.componentDidUpdate!="function"||i===e.memoizedProps&&d===e.memoizedState||(t.flags|=4),typeof o.getSnapshotBeforeUpdate!="function"||i===e.memoizedProps&&d===e.memoizedState||(t.flags|=1024),a=!1)}return o=a,Xi(e,t),a=(t.flags&128)!==0,o||a?(o=t.stateNode,n=a&&typeof n.getDerivedStateFromError!="function"?null:o.render(),t.flags|=1,e!==null&&a?(t.child=ri(t,e.child,null,r),t.child=ri(t,null,n,r)):mt(e,t,n,r),t.memoizedState=o.state,e=t.child):e=Er(e,t,r),e}function gy(e,t,n,a){return ei(),t.flags|=256,mt(e,t,n,a),t.child}var cf={dehydrated:null,treeContext:null,retryLane:0,hydrationErrors:null};function df(e){return{baseLanes:e,cachePool:J0()}}function pf(e,t,n){return e=e!==null?e.childLanes&~n:0,t&&(e|=In),e}function qv(e,t,n){var a=t.pendingProps,r=!1,o=(t.flags&128)!==0,i;if((i=o)||(i=e!==null&&e.memoizedState===null?!1:(Ut.current&2)!==0),i&&(r=!0,t.flags&=-129),i=(t.flags&32)!==0,t.flags&=-33,e===null){if(re){if(r?so(t):uo(),(e=De)?(e=X1(e,oa),e=e!==null&&e.data!=="&"?e:null,e!==null&&(t.memoizedState={dehydrated:e,treeContext:bo!==null?{id:Qa,overflow:Pa}:null,retryLane:536870912,hydrationErrors:null},n=Z0(e),n.return=t,t.child=n,At=t,De=null)):e=null,e===null)throw mo(t);return Lb(e)?t.lanes=32:t.lanes=536870912,null}return o=a.children,a=a.fallback,r?(uo(),r=t.mode,o=bd({mode:"hidden",children:o},r),a=Qo(a,r,n,null),o.return=t,a.return=t,o.sibling=a,t.child=o,a=t.child,a.memoizedState=df(n),a.childLanes=pf(e,i,n),t.memoizedState=cf,Ts(null,a)):(so(t),kb(t,o))}var l=e.memoizedState;if(l!==null){var s=l.dehydrated;if(s!==null)return o6(e,t,o,i,a,s,l,n)}return r?(uo(),r=a.fallback,o=t.mode,l=e.child,s=l.sibling,a=kr(l,{mode:"hidden",children:a.children}),a.subtreeFlags=l.subtreeFlags&1206910976,s!==null?r=kr(s,r):(r=Qo(r,o,n,null),r.flags|=2),r.return=t,a.return=t,a.sibling=r,t.child=a,Ts(null,a),a=t.child,r=e.child.memoizedState,r===null?r=df(n):(o=r.cachePool,o!==null?(l=ut._currentValue,o=o.parent!==l?{parent:l,pool:l}:o):o=J0(),r={baseLanes:r.baseLanes|n,cachePool:o}),a.memoizedState=r,a.childLanes=pf(e,i,n),t.memoizedState=cf,Ts(e.child,a)):(so(t),n=e.child,e=n.sibling,n=kr(n,{mode:"visible",children:a.children}),n.return=t,n.sibling=null,e!==null&&(i=t.deletions,i===null?(t.deletions=[e],t.flags|=16):i.push(e)),t.child=n,t.memoizedState=null,n)}function kb(e,t){return t=bd({mode:"visible",children:t},e.mode),t.return=e,e.child=t}function bd(e,t){return e=Cn(22,e,null,t),e.lanes=0,e}function Wu(e,t,n){return ri(t,e.child,null,n),e=kb(t,t.pendingProps.children),e.flags|=2,t.memoizedState=null,e}function o6(e,t,n,a,r,o,i,l){if(n)return t.flags&256?(so(t),t.flags&=-257,Wu(e,t,l)):t.memoizedState!==null?(uo(),t.child=e.child,t.flags|=128,null):(uo(),o=r.fallback,i=t.mode,r=bd({mode:"visible",children:r.children},i),o=Qo(o,i,l,null),o.flags|=2,r.return=t,o.return=t,r.sibling=o,t.child=r,ri(t,e.child,null,l),r=t.child,r.memoizedState=df(l),r.childLanes=pf(e,a,l),t.memoizedState=cf,Ts(null,r));if(so(t),Lb(o)){if(a=o.nextSibling&&o.nextSibling.dataset,a)var s=a.dgst;return a=s,a!==""&&(r=Error(z(419)),r.stack="",r.digest=a,_s({value:r,source:null,stack:null})),Wu(e,t,l)}if(ct||ti(e,t,l,!1),a=(l&e.childLanes)!==0,ct||a){if(go.current!==null)return Wu(e,t,l);if(a=Be,a!==null&&(r=v0(a,l),r!==0&&r!==i.retryLane))throw i.retryLane=r,di(e,r),En(a,e,r),wb;return Hf(o)||Pc(),Wu(e,t,l)}return Hf(o)?(t.flags|=192,t.child=e.child,null):(e=i.treeContext,De=ia(o.nextSibling),At=t,re=!0,oo=null,oa=!1,e!==null&&P0(t,e),t=kb(t,r.children),t.flags|=134221824,t)}function xy(e,t,n){e.lanes|=t;var a=e.alternate;a!==null&&(a.lanes|=t),hc(e.return,t,n)}function yy(e){for(var t=null;e!==null;){var n=e.alternate;n!==null&&Uc(n)===null&&(t=e),e=e.sibling}return t}function Ju(e,t,n,a,r,o){var i=e.memoizedState;i===null?e.memoizedState={isBackwards:t,rendering:null,renderingStartTime:0,last:a,tail:n,tailMode:r,treeForkCount:o}:(i.isBackwards=t,i.rendering=null,i.renderingStartTime=0,i.last=a,i.tail=n,i.tailMode=r,i.treeForkCount=o)}function gh(e){var t=e.child;for(e.child=null;t!==null;){var n=t.sibling;t.sibling=e.child,e.child=t,t=n}}function hf(e,t,n){var a=t.pendingProps,r=a.revealOrder,o=a.tail;a=a.children;var i=Ut.current;if(t.flags&128)return Ds(t,i),null;var l=(i&2)!==0;if(l?(i=i&1|2,t.flags|=128):i&=1,Ds(t,i),r==="backwards"&&e!==null?(gh(e),mt(e,t,a,n),gh(e)):mt(e,t,a,n),a=re?zs:0,!l&&e!==null&&(e.flags&128)!==0)e:for(e=t.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&xy(e,n,t);else if(e.tag===19)xy(e,n,t);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===t)break e;for(;e.sibling===null;){if(e.return===null||e.return===t)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}switch(r){case"backwards":n=yy(t.child),n===null?(r=t.child,t.child=null):(r=n.sibling,n.sibling=null,gh(t)),Ju(t,!0,r,null,o,a);break;case"unstable_legacy-backwards":for(n=null,r=t.child,t.child=null;r!==null;){if(e=r.alternate,e!==null&&Uc(e)===null){t.child=r;break}e=r.sibling,r.sibling=n,n=r,r=e}Ju(t,!0,n,null,o,a);break;case"together":Ju(t,!1,null,null,void 0,a);break;case"independent":t.memoizedState=null;break;default:n=yy(t.child),n===null?(r=t.child,t.child=null):(r=n.sibling,n.sibling=null),Ju(t,!1,r,n,o,a)}return t.child}function vy(e,t,n){var a=t.pendingProps;return eo(t,t.type,a.value),mt(e,t,a.children,n),t.child}function Er(e,t,n){if(e!==null&&(t.dependencies=e.dependencies),yo|=t.lanes,(n&t.childLanes)===0)if(e!==null){if(ti(e,t,n,!1),(n&t.childLanes)===0)return null}else return null;if(e!==null&&t.child!==e.child)throw Error(z(153));if(t.child!==null){for(e=t.child,n=kr(e,e.pendingProps),t.child=n,n.return=t;e.sibling!==null;)e=e.sibling,n=n.sibling=kr(e,e.pendingProps),n.return=t;n.sibling=null}return t.child}function Sb(e,t){return(e.lanes&t)!==0?!0:(e=e.dependencies,!!(e!==null&&Dc(e)))}function i6(e,t,n){switch(t.tag){case 3:Ec(t,t.stateNode.containerInfo),eo(t,ut,e.memoizedState.cache),ei();break;case 27:case 5:Uh(t);break;case 4:Ec(t,t.stateNode.containerInfo);break;case 10:eo(t,t.type,t.memoizedProps.value);break;case 31:if(t.memoizedState!==null)return t.flags|=128,nf(t),null;break;case 13:var a=t.memoizedState;if(a!==null){if(a.dehydrated!==null)return so(t),t.flags|=128,null;a=ti(e,t,n,!1);var r=t.child.childLanes;return a||(n&r)!==0?qv(e,t,n):(so(t),e=Er(e,t,n),e!==null?e.sibling:null)}so(t);break;case 19:if(t.flags&128)return hf(e,t,n);if(r=(e.flags&128)!==0,a=(n&t.childLanes)!==0,a||(ti(e,t,n,!1),a=(n&t.childLanes)!==0),r){if(a)return hf(e,t,n);t.flags|=128}if(r=t.memoizedState,r!==null&&(r.rendering=null,r.tail=null,r.lastEffect=null),Ds(t,Ut.current),a)break;return null;case 22:return t.lanes=0,Xv(e,t,n,t.pendingProps);case 24:eo(t,ut,e.memoizedState.cache)}return Er(e,t,n)}function Vv(e,t,n){if(e!==null)if(e.memoizedProps!==t.pendingProps)ct=!0;else{if(!Sb(e,n)&&(t.flags&128)===0)return ct=!1,i6(e,t,n);ct=(e.flags&131072)!==0}else ct=!1,re&&(t.flags&1048576)!==0&&Q0(t,zs,t.index);switch(t.lanes=0,t.tag){case 16:e:{var a=t.pendingProps;if(e=qo(t.elementType),t.type=e,typeof e=="function")tb(e)?(a=ii(e,a),t.tag=1,t=my(null,t,e,a,n)):(t.tag=0,t=uf(null,t,e,a,n));else{if(e!=null){var r=e.$$typeof;if(r===Yf){t.tag=11,t=dy(null,t,e,a,n);break e}else if(r===Gf){t.tag=14,t=py(null,t,e,a,n);break e}else if(r===Fa){t.tag=10,t.type=e,t=vy(null,t,n);break e}}throw t=Hh(e)||e,Error(z(306,t,""))}}return t;case 0:return uf(e,t,t.type,t.pendingProps,n);case 1:return a=t.type,r=ii(a,t.pendingProps),my(e,t,a,r,n);case 3:e:{if(Ec(t,t.stateNode.containerInfo),e===null)throw Error(z(387));a=t.pendingProps;var o=t.memoizedState;r=o.element,Jh(e,t),ks(t,a,null,n);var i=t.memoizedState;if(a=i.cache,eo(t,ut,a),a!==o.cache&&Ph(t,[ut],n,!0),ws(),a=i.element,o.isDehydrated)if(o={element:a,isDehydrated:!1,cache:i.cache},t.updateQueue.baseState=o,t.memoizedState=o,t.flags&256){t=gy(e,t,a,n);break e}else if(a!==r){r=ra(Error(z(424)),t),_s(r),t=gy(e,t,a,n);break e}else for(e=t.stateNode.containerInfo,e.nodeType===9?e=e.body:e=e.nodeName==="HTML"?e.ownerDocument.body:e,De=ia(e.firstChild),At=t,re=!0,oo=null,oa=!0,n=nv(t,null,a,n),t.child=n;n;)n.flags=n.flags&-3|134221824,n=n.sibling;else{if(ei(),a===r){t=Er(e,t,n);break e}mt(e,t,a,n)}t=t.child}return t;case 26:return Xi(e,t),e===null?(n=Ky(t.type,null,t.pendingProps,null))?t.memoizedState=n:re||(t.stateNode=L1(t.type,t.pendingProps,ro.current,t)):t.memoizedState=Ky(t.type,e.memoizedProps,t.pendingProps,e.memoizedState),null;case 27:return Uh(t),e===null&&re&&(a=t.stateNode=q1(t.type,t.pendingProps,ro.current),At=t,oa=!0,r=De,wo(t.type)?($f=r,De=ia(a.firstChild)):De=r),mt(e,t,t.pendingProps.children,n),Xi(e,t),e===null&&(t.flags|=4194304),t.child;case 5:return e===null&&re&&((r=a=De)&&(a=W6(a,t.type,t.pendingProps,oa),a!==null?(t.stateNode=a,At=t,De=ia(a.firstChild),oa=!1,r=!0):r=!1),r||mo(t)),Uh(t),r=t.type,o=t.pendingProps,i=e!==null?e.memoizedProps:null,a=o.children,_f(r,o)?a=null:i!==null&&_f(r,i)&&(t.flags|=32),t.memoizedState!==null&&(r=cb(e,t,ZC,null,null,n),Nl._currentValue=r),Xi(e,t),mt(e,t,a,n),t.child;case 6:return e===null&&re&&((e=n=De)&&(n=J6(n,t.pendingProps,oa),n!==null?(t.stateNode=n,At=t,De=null,e=!0):e=!1),e||mo(t)),null;case 13:return qv(e,t,n);case 4:return Ec(t,t.stateNode.containerInfo),a=t.pendingProps,e===null?t.child=ri(t,null,a,n):mt(e,t,a,n),t.child;case 11:return dy(e,t,t.type,t.pendingProps,n);case 7:return a=t.pendingProps,Xi(e,t),mt(e,t,a,n),t.child;case 8:return mt(e,t,t.pendingProps.children,n),t.child;case 12:return mt(e,t,t.pendingProps.children,n),t.child;case 10:return vy(e,t,n);case 9:return r=t.type._context,a=t.pendingProps.children,ni(t),r=Ht(r),a=a(r),t.flags|=1,mt(e,t,a,n),t.child;case 14:return py(e,t,t.type,t.pendingProps,n);case 15:return Gv(e,t,t.type,t.pendingProps,n);case 19:return hf(e,t,n);case 31:return r6(e,t,n);case 22:return Xv(e,t,n,t.pendingProps);case 24:return ni(t),a=Ht(ut),e===null?(r=rb(),r===null&&(r=Be,o=ab(),r.pooledCache=o,o.refCount++,o!==null&&(r.pooledCacheLanes|=n),r=o),t.memoizedState={parent:a,cache:r},ib(t),eo(t,ut,r)):((e.lanes&n)!==0&&(Jh(e,t),ks(t,null,null,n),ws()),r=e.memoizedState,o=t.memoizedState,r.parent!==a?(r={parent:a,cache:a},t.memoizedState=r,t.lanes===0&&(t.memoizedState=t.updateQueue.baseState=r),eo(t,ut,a)):(a=o.cache,eo(t,ut,a),a!==r.cache&&Ph(t,[ut],n,!0))),mt(e,t,t.pendingProps.children,n),t.child;case 30:return t.stateNode===null&&(t.stateNode={autoName:null,paired:null,clones:null,ref:null}),a=t.pendingProps,a.name!=null&&a.name!=="auto"?t.flags|=e===null?18882560:18874368:re&&ud(t),e!==null&&e.memoizedProps.name!==a.name?t.flags|=4194816:Xi(e,t),mt(e,t,a.children,n),t.child;case 29:throw t.pendingProps}throw Error(z(156,t.tag))}function yr(e){e.flags|=4}function xh(e,t,n,a,r){var o;if((o=(e.mode&32)!==0)&&(o=n===null?Qy(t,a):Qy(t,a)&&(a.src!==n.src||a.srcSet!==n.srcSet)),o){if(e.flags|=16777216,(r&335544128)===r)if(e.stateNode.complete)e.flags|=8192;else if(w1())e.flags|=8192;else throw Wo=Hc,ob}else e.flags&=-16777217}function wy(e,t){if(t.type!=="stylesheet"||(t.state.loading&4)!==0)e.flags&=-16777217;else if(e.flags|=16777216,!Z1(t))if(w1())e.flags|=8192;else throw Wo=Hc,ob}function ec(e,t){t!==null&&(e.flags|=4),e.flags&16384&&(t=e.tag!==22?g0():536870912,e.lanes|=t,yl|=t)}function ls(e,t){if(!re)switch(e.tailMode){case"visible":break;case"collapsed":for(var n=e.tail,a=null;n!==null;)n.alternate!==null&&(a=n),n=n.sibling;a===null?t||e.tail===null?e.tail=null:e.tail.sibling=null:a.sibling=null;break;default:for(t=e.tail,n=null;t!==null;)t.alternate!==null&&(n=t),t=t.sibling;n===null?e.tail=null:n.sibling=null}}function Le(e){var t=e.alternate!==null&&e.alternate.child===e.child,n=0,a=0;if(t)for(var r=e.child;r!==null;)n|=r.lanes|r.childLanes,a|=r.subtreeFlags&1206910976,a|=r.flags&1206910976,r.return=e,r=r.sibling;else for(r=e.child;r!==null;)n|=r.lanes|r.childLanes,a|=r.subtreeFlags,a|=r.flags,r.return=e,r=r.sibling;return e.subtreeFlags|=a,e.childLanes=n,t}function l6(e,t,n){var a=t.pendingProps;switch(nb(t),t.tag){case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return Le(t),null;case 1:return Le(t),null;case 3:return n=t.stateNode,a=null,e!==null&&(a=e.memoizedState.cache),t.memoizedState.cache!==a&&(t.flags|=2048),Sr(ut),bl(),n.pendingContext&&(n.context=n.pendingContext,n.pendingContext=null),(e===null||e.child===null)&&(Yi(t)?yr(t):e===null||e.memoizedState.isDehydrated&&(t.flags&256)===0||(t.flags|=1024,hh())),Le(t),null;case 26:var r=t.type,o=t.memoizedState;return e===null?(yr(t),o!==null?(Le(t),wy(t,o)):(Le(t),xh(t,r,null,a,n))):o?o!==e.memoizedState?(yr(t),Le(t),wy(t,o)):(Le(t),t.flags&=-16777217):(e=e.memoizedProps,e!==a&&yr(t),Le(t),xh(t,r,e,a,n)),null;case 27:if(Mc(t),n=ro.current,r=t.type,e!==null&&t.stateNode!=null)e.memoizedProps!==a&&yr(t);else{if(!a){if(t.stateNode===null)throw Error(z(166));return Le(t),t.subtreeFlags&=-33554433,null}e=Wa.current,Yi(t)?Fx(t,e):(e=q1(r,a,n),t.stateNode=e,yr(t))}return Le(t),t.subtreeFlags&=-33554433,null;case 5:if(Mc(t),r=t.type,e!==null&&t.stateNode!=null)e.memoizedProps!==a&&yr(t);else{if(!a){if(t.stateNode===null)throw Error(z(166));return Le(t),t.subtreeFlags&=-33554433,null}if(o=Wa.current,Yi(t))Fx(t,o);else{var i=js(ro.current);switch(o){case 1:o=i.createElementNS("http://www.w3.org/2000/svg",r);break;case 2:o=i.createElementNS("http://www.w3.org/1998/Math/MathML",r);break;default:switch(r){case"svg":o=i.createElementNS("http://www.w3.org/2000/svg",r);break;case"math":o=i.createElementNS("http://www.w3.org/1998/Math/MathML",r);break;case"script":o=i.createElement("div"),o.innerHTML="<script><\/script>",o=o.removeChild(o.firstChild);break;case"select":o=typeof a.is=="string"?i.createElement("select",{is:a.is}):i.createElement("select"),a.multiple?o.multiple=!0:a.size&&(o.size=a.size);break;default:o=typeof a.is=="string"?i.createElement(r,{is:a.is}):i.createElement(r)}}o[Dt]=t,o[Rn]=a;e:for(i=t.child;i!==null;){if(i.tag===5||i.tag===6)o.appendChild(i.stateNode);else if(i.tag!==4&&i.tag!==27&&i.child!==null){i.child.return=i,i=i.child;continue}if(i===t)break e;for(;i.sibling===null;){if(i.return===null||i.return===t)break e;i=i.return}i.sibling.return=i.return,i=i.sibling}t.stateNode=o;e:switch(jt(o,r,a),r){case"button":case"input":case"select":case"textarea":a=!!a.autoFocus;break e;case"img":a=!0;break e;default:a=!1}a&&yr(t)}}return Le(t),t.subtreeFlags&=-33554433,xh(t,t.type,e===null?null:e.memoizedProps,t.pendingProps,n),null;case 6:if(e&&t.stateNode!=null)e.memoizedProps!==a&&yr(t);else{if(typeof a!="string"&&t.stateNode===null)throw Error(z(166));if(e=ro.current,Yi(t)){if(e=t.stateNode,n=t.memoizedProps,a=null,r=At,r!==null)switch(r.tag){case 27:case 5:a=r.memoizedProps}e[Dt]=t,e=!!(e.nodeValue===n||a!==null&&a.suppressHydrationWarning===!0||z1(e.nodeValue,n)),e||mo(t,!0)}else e=js(e).createTextNode(a),e[Dt]=t,t.stateNode=e}return Le(t),null;case 31:if(n=t.memoizedState,e===null||e.memoizedState!==null){if(a=Yi(t),n!==null){if(e===null){if(!a)throw Error(z(318));if(e=t.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(z(557));e[Dt]=t}else ei(),(t.flags&128)===0&&(t.memoizedState=null),t.flags|=4;Le(t),e=!1}else n=hh(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=n),e=!0;if(!e)return t.flags&256?(Un(t),t):(Un(t),null);if((t.flags&128)!==0)throw Error(z(558))}return Le(t),null;case 13:if(a=t.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(r=Yi(t),a!==null&&a.dehydrated!==null){if(e===null){if(!r)throw Error(z(318));if(r=t.memoizedState,r=r!==null?r.dehydrated:null,!r)throw Error(z(317));r[Dt]=t}else ei(),(t.flags&128)===0&&(t.memoizedState=null),t.flags|=4;Le(t),r=!1}else r=hh(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=r),r=!0;if(!r)return t.flags&256?(Un(t),t):(Un(t),null)}return Un(t),(t.flags&128)!==0?(t.lanes=n,t):(n=a!==null,e=e!==null&&e.memoizedState!==null,n&&(a=t.child,r=null,a.alternate!==null&&a.alternate.memoizedState!==null&&a.alternate.memoizedState.cachePool!==null&&(r=a.alternate.memoizedState.cachePool.pool),o=null,a.memoizedState!==null&&a.memoizedState.cachePool!==null&&(o=a.memoizedState.cachePool.pool),o!==r&&(a.flags|=2048)),n!==e&&n&&(t.child.flags|=8192),ec(t,t.updateQueue),Le(t),null);case 4:return bl(),e===null&&Ob(t.stateNode.containerInfo),t.flags|=67108864,Le(t),null;case 10:return Sr(t.type),Le(t),null;case 19:if(sb(t),a=t.memoizedState,a===null)return Le(t),null;if(r=(t.flags&128)!==0,o=a.rendering,o===null)if(r)ls(a,!1);else{if(et!==0||e!==null&&(e.flags&128)!==0)for(e=t.child;e!==null;){if(o=Uc(e),o!==null){for(t.flags|=128,ls(a,!1),e=o.updateQueue,t.updateQueue=e,ec(t,e),t.subtreeFlags=0,e=n,n=t.child;n!==null;)F0(n,e),n=n.sibling;return Ds(t,Ut.current&1|2),re&&vr(t,a.treeForkCount),t.child}e=e.sibling}a.tail!==null&&Yn()>Zc&&(t.flags|=128,r=!0,ls(a,!1),t.lanes=4194304)}else{if(!r)if(e=Uc(o),e!==null){if(t.flags|=128,r=!0,e=e.updateQueue,t.updateQueue=e,ec(t,e),ls(a,!0),a.tail===null&&a.tailMode!=="collapsed"&&a.tailMode!=="visible"&&!o.alternate&&!re)return Le(t),null}else 2*Yn()-a.renderingStartTime>Zc&&n!==536870912&&(t.flags|=128,r=!0,ls(a,!1),t.lanes=4194304);a.isBackwards?(o.sibling=t.child,t.child=o):(e=a.last,e!==null?e.sibling=o:t.child=o,a.last=o)}if(a.tail!==null){e=a.tail;e:{for(n=e;n!==null;){if(n.alternate!==null){n=!1;break e}n=n.sibling}n=!0}return a.rendering=e,a.tail=e.sibling,a.renderingStartTime=Yn(),e.sibling=null,o=Ut.current,o=r?o&1|2:o&1,a.tailMode==="visible"||a.tailMode==="collapsed"||!n||re?Ds(t,o):(n=o,He(It,t),He(Ut,n),Pt===null&&(Pt=t)),re&&vr(t,a.treeForkCount),e}return Le(t),null;case 22:case 23:return Un(t),lb(),a=t.memoizedState!==null,e!==null?e.memoizedState!==null!==a&&(t.flags|=8192):a&&(t.flags|=8192),a?(n&536870912)!==0&&(t.flags&128)===0&&(Le(t),t.subtreeFlags&6&&(t.flags|=8192)):Le(t),n=t.updateQueue,n!==null&&ec(t,n.retryQueue),n=null,e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(n=e.memoizedState.cachePool.pool),a=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(a=t.memoizedState.cachePool.pool),a!==n&&(t.flags|=2048),e!==null&&$t(Po),null;case 24:return n=null,e!==null&&(n=e.memoizedState.cache),t.memoizedState.cache!==n&&(t.flags|=2048),Sr(ut),Le(t),null;case 25:return null;case 30:return t.flags|=33554432,Le(t),null}throw Error(z(156,t.tag))}function s6(e,t){switch(nb(t),t.tag){case 1:return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 3:return Sr(ut),bl(),e=t.flags,(e&65536)!==0&&(e&128)===0?(t.flags=e&-65537|128,t):null;case 26:case 27:case 5:return Mc(t),null;case 31:if(t.memoizedState!==null){if(Un(t),t.alternate===null)throw Error(z(340));ei()}return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 13:if(Un(t),e=t.memoizedState,e!==null&&e.dehydrated!==null){if(t.alternate===null)throw Error(z(340));ei()}return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 19:return sb(t),e=t.flags,e&65536?(t.flags=e&-65537|128,e=t.memoizedState,e!==null&&(e.rendering=null,e.tail=null),t.flags|=4,t):null;case 4:return bl(),null;case 10:return Sr(t.type),null;case 22:case 23:return Un(t),lb(),e!==null&&$t(Po),e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 24:return Sr(ut),null;case 25:return null;default:return null}}function Kv(e,t){switch(nb(t),t.tag){case 3:Sr(ut),bl();break;case 26:case 27:case 5:Mc(t);break;case 4:bl();break;case 31:t.memoizedState!==null&&Un(t);break;case 13:Un(t);break;case 19:sb(t);break;case 10:Sr(t.type);break;case 22:case 23:Un(t),lb(),e!==null&&$t(Po);break;case 24:Sr(ut)}}function Js(e,t){try{var n=t.updateQueue,a=n!==null?n.lastEffect:null;if(a!==null){var r=a.next;n=r;do{if((n.tag&e)===e){a=void 0;var o=n.create,i=n.inst;a=o(),i.destroy=a}n=n.next}while(n!==r)}}catch(l){Ae(t,t.return,l)}}function xo(e,t,n){try{var a=t.updateQueue,r=a!==null?a.lastEffect:null;if(r!==null){var o=r.next;a=o;do{if((a.tag&e)===e){var i=a.inst,l=i.destroy;if(l!==void 0){i.destroy=void 0,r=t;var s=n,u=l;try{u()}catch(c){Ae(r,s,c)}}}a=a.next}while(a!==o)}}catch(c){Ae(t,t.return,c)}}function Fv(e){var t=e.updateQueue;if(t!==null){var n=e.stateNode;try{rv(t,n)}catch(a){Ae(e,e.return,a)}}}function Zv(e,t,n){n.props=ii(e.type,e.memoizedProps),n.state=e.memoizedState;try{n.componentWillUnmount()}catch(a){Ae(e,t,a)}}function Va(e,t){try{var n=e.ref;if(n!==null){switch(e.tag){case 26:case 27:case 5:var a=e.stateNode;break;case 30:var r=e.stateNode,o=Nr(e.memoizedProps,r);(r.ref===null||r.ref.name!==o)&&(r.ref=U1(o)),a=r.ref;break;case 7:if(e.stateNode===null){var i=new Kn(e);Mn(e.child,!1,Q6,i,void 0,void 0),e.stateNode=i}a=e.stateNode;break;default:a=e.stateNode}typeof n=="function"?e.refCleanup=n(a):n.current=a}}catch(l){Ae(e,t,l)}}function Lt(e,t){var n=e.ref,a=e.refCleanup;if(n!==null)if(typeof a=="function")try{a()}catch(r){Ae(e,t,r)}finally{e.refCleanup=null,e=e.alternate,e!=null&&(e.refCleanup=null)}else if(typeof n=="function")try{n(null)}catch(r){Ae(e,t,r)}else n.current=null}function Xc(e,t){if((e.tag===5||e.tag===27||e.tag===6)&&e.alternate===null&&t!==null)for(var n=0;n<t.length;n++)G1(e.stateNode,t[n])}function ky(e){for(var t=e.return;t!==null&&(Nb(t)&&G1(e.stateNode,t.stateNode),!Tb(t));)t=t.return}function Ns(e){for(var t=e.return;t!==null&&(Nb(t)&&P6(e.stateNode,t.stateNode),!Tb(t));)t=t.return}function Tb(e){return e.tag===5||e.tag===3||e.tag===27}function Nb(e){return e&&e.tag===7&&e.stateNode!==null}function ff(e){var t=e.type,n=e.memoizedProps,a=e.stateNode;try{e:switch(t){case"button":case"input":case"select":case"textarea":n.autoFocus&&a.focus();break e;case"img":n.src?a.src=n.src:n.srcSet&&(a.srcset=n.srcSet)}}catch(r){Ae(e,e.return,r)}}function yh(e,t,n){try{var a=e.stateNode;O6(a,e.type,n,t),a[Rn]=t}catch(r){Ae(e,e.return,r)}}function Qv(e){return e.tag===5||e.tag===3||e.tag===26||e.tag===27&&wo(e.type)||e.tag===4}function vh(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||Qv(e.return))return null;e=e.return}for(e.sibling.return=e.return,e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.tag===27&&wo(e.type)||e.flags&2||e.child===null||e.tag===4)continue e;e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function bf(e,t,n,a){var r=e.tag;if(r===5||r===6)r=e.stateNode,t?(n.nodeType===9?n.body:n.nodeName==="HTML"?n.ownerDocument.body:n).insertBefore(r,t):(t=n.nodeType===9?n.body:n.nodeName==="HTML"?n.ownerDocument.body:n,t.appendChild(r),n=n._reactRootContainer,n!=null||t.onclick!==null||(t.onclick=Za)),Xc(e,a),be=!0;else if(r!==4&&(r===27&&(Xc(e,a),a=null,wo(e.type)&&(n=e.stateNode,t=null)),e=e.child,e!==null))for(bf(e,t,n,a),e=e.sibling;e!==null;)bf(e,t,n,a),e=e.sibling}function qc(e,t,n,a){var r=e.tag;if(r===5||r===6)r=e.stateNode,t?n.insertBefore(r,t):n.appendChild(r),Xc(e,a),be=!0;else if(r!==4&&(r===27&&(Xc(e,a),a=null,wo(e.type)&&(n=e.stateNode)),e=e.child,e!==null))for(qc(e,t,n,a),e=e.sibling;e!==null;)qc(e,t,n,a),e=e.sibling}function Pv(e){var t=e.stateNode,n=e.memoizedProps;try{for(var a=e.type,r=t.attributes;r.length;)t.removeAttributeNode(r[0]);jt(t,a,n),t[Dt]=e,t[Rn]=n}catch(o){Ae(e,e.return,o)}}var Vc=!1,jn=null;function Sy(e){(e.tag===30||(e.subtreeFlags&33554432)!==0)&&(Vc=!0)}var Ka=null;function Ty(){var e=Ka;return Ka=null,e}var An=0;function Bl(e,t,n,a,r){return An=0,Wv(e.child,t,n,a,r)}function Wv(e,t,n,a,r){for(var o=!1;e!==null;){if(e.tag===5){var i=e.stateNode;if(a!==null){var l=Lf(i);a.push(l),l.view&&(o=!0)}else o||Lf(i).view&&(o=!0);Vc=!0,D1(i,An===0?t:t+"_"+An,n),An++}else(e.tag!==22||e.memoizedState===null)&&(e.tag===30&&r||Wv(e.child,t,n,a,r)&&(o=!0));e=e.sibling}return o}function er(e,t){for(;e!==null;)e.tag===5?H1(e.stateNode,e.memoizedProps):(e.tag!==22||e.memoizedState===null)&&(e.tag===30&&t||er(e.child,t)),e=e.sibling}function xc(e){if((e.subtreeFlags&18874368)!==0)for(e=e.child;e!==null;){if((e.tag!==22||e.memoizedState===null)&&(xc(e),e.tag===30&&(e.flags&18874368)!==0&&e.stateNode.paired)){var t=e.memoizedProps;if(t.name==null||t.name==="auto")throw Error(z(544));var n=t.name;t=Br(t.default,t.share),t!=="none"&&(Bl(e,n,t,null,!1)||er(e.child,!1))}e=e.sibling}}function mf(e,t){if(e.tag===30){var n=e.stateNode,a=e.memoizedProps,r=Nr(a,n),o=Br(a.default,n.paired?a.share:a.enter);o!=="none"?Bl(e,r,o,null,!1)?(xc(e),n.paired||t||vl(e,a.onEnter)):er(e.child,!1):xc(e)}else if((e.subtreeFlags&33554432)!==0)for(e=e.child;e!==null;)mf(e,t),e=e.sibling;else xc(e)}function gf(e){if(jn!==null&&jn.size!==0){var t=jn;if((e.subtreeFlags&18874368)!==0)for(e=e.child;e!==null;){if(e.tag!==22||e.memoizedState===null){if(e.tag===30&&(e.flags&18874368)!==0){var n=e.memoizedProps,a=n.name;if(a!=null&&a!=="auto"){var r=t.get(a);if(r!==void 0){var o=Br(n.default,n.share);if(o!=="none"&&(Bl(e,a,o,null,!1)?(o=e.stateNode,r.paired=o,o.paired=r,vl(e,n.onShare)):er(e.child,!1)),t.delete(a),t.size===0)break}}}gf(e)}e=e.sibling}}}function xf(e){if(e.tag===30){var t=e.memoizedProps,n=Nr(t,e.stateNode),a=jn!==null?jn.get(n):void 0,r=Br(t.default,a!==void 0?t.share:t.exit);r!=="none"&&(Bl(e,n,r,null,!1)?a!==void 0?(r=e.stateNode,a.paired=r,r.paired=a,jn.delete(n),vl(e,t.onShare)):vl(e,t.onExit):er(e.child,!1)),jn!==null&&gf(e)}else if((e.subtreeFlags&33554432)!==0)for(e=e.child;e!==null;)xf(e),e=e.sibling;else jn!==null&&gf(e)}function Jv(e){for(e=e.child;e!==null;){if(e.tag===30){var t=e.memoizedProps,n=Nr(t,e.stateNode);t=Br(t.default,t.update),e.flags&=-5,t!=="none"&&Bl(e,n,t,e.memoizedState=[],!1)}else(e.subtreeFlags&33554432)!==0&&Jv(e);e=e.sibling}}function yf(e){if((e.subtreeFlags&18874368)!==0)for(e=e.child;e!==null;){if(e.tag!==22||e.memoizedState===null){if(e.tag===30&&(e.flags&18874368)!==0){var t=e.stateNode;t.paired!==null&&(t.paired=null,er(e.child,!1))}yf(e)}e=e.sibling}}function yc(e){if(e.tag===30)e.stateNode.paired=null,er(e.child,!1),yf(e);else if((e.subtreeFlags&33554432)!==0)for(e=e.child;e!==null;)yc(e),e=e.sibling;else yf(e)}function e1(e){for(e=e.child;e!==null;)e.tag===30?er(e.child,!1):(e.subtreeFlags&33554432)!==0&&e1(e),e=e.sibling}function Ab(e,t,n,a,r,o,i){for(var l=!1;t!==null;){if(t.tag===5){var s=t.stateNode;if(o!==null&&An<o.length){var u=o[An],c=Lf(s);(u.view||c.view)&&(l=!0);var p;if(p=(e.flags&4)===0)if(c.clip)p=!0;else{p=u.rect;var d=c.rect;p=p.y!==d.y||p.x!==d.x||p.height!==d.height||p.width!==d.width}p&&(e.flags|=4),c.abs?c=!u.abs:(u=u.rect,c=c.rect,c=u.height!==c.height||u.width!==c.width),c&&(e.flags|=32)}else e.flags|=32;(e.flags&4)!==0&&D1(s,An===0?n:n+"_"+An,r),l&&(e.flags&4)!==0||(Ka===null&&(Ka=[]),Ka.push(s,An===0?a:a+"_"+An,t.memoizedProps)),An++}else(t.tag!==22||t.memoizedState===null)&&(t.tag===30&&i?e.flags|=t.flags&32:Ab(e,t.child,n,a,r,o,i)&&(l=!0));t=t.sibling}return l}function t1(e,t){for(e=e.child;e!==null;){if(e.tag===30){var n=e.memoizedProps,a=e.stateNode,r=Nr(n,a),o=Br(n.default,n.update);if(t){a=a.clones;var i=a===null?null:a.map($6)}else i=e.memoizedState,e.memoizedState=null;a=e;var l=e.child;An=0,r=Ab(a,l,r,r,o,i,!1),(e.flags&4)!==0&&r&&(t||vl(e,n.onUpdate))}else(e.subtreeFlags&33554432)!==0&&t1(e,t);e=e.sibling}}var St=!1,Se=!1,Ga=!1,wh=!1,Ny=typeof WeakSet=="function"?WeakSet:Set,Tt=null,Xa=!1,bs=!1,Kc=!1,vf=!1;function u6(e,t,n){if(e=e.containerInfo,Of=Al,e=j0(e),Wf(e)){if("selectionStart"in e)var a={start:e.selectionStart,end:e.selectionEnd};else e:{a=(a=e.ownerDocument)&&a.defaultView||window;var r=a.getSelection&&a.getSelection();if(r&&r.rangeCount!==0){a=r.anchorNode;var o=r.anchorOffset,i=r.focusNode;r=r.focusOffset;try{a.nodeType,i.nodeType}catch{a=null;break e}var l=0,s=-1,u=-1,c=0,p=0,d=e,h=null;t:for(;;){for(var f;d!==a||o!==0&&d.nodeType!==3||(s=l+o),d!==i||r!==0&&d.nodeType!==3||(u=l+r),d.nodeType===3&&(l+=d.nodeValue.length),(f=d.firstChild)!==null;)h=d,d=f;for(;;){if(d===e)break t;if(h===a&&++c===o&&(s=l),h===i&&++p===r&&(u=l),(f=d.nextSibling)!==null)break;d=h,h=d.parentNode}d=f}a=s===-1||u===-1?null:{start:s,end:u}}else a=null}a=a||{start:0,end:0}}else a=null;for(zf={focusedElem:e,selectionRange:a},Al=!1,n=(n&335544064)===n,Tt=t,t=n?9270:1024;Tt!==null;){if(e=Tt,n&&(a=e.deletions,a!==null))for(o=0;o<a.length;o++)n&&xf(a[o]);if(e.alternate===null&&(e.flags&2)!==0)n&&Sy(e),tc(n);else{if(e.tag===22){if(a=e.alternate,e.memoizedState!==null){a!==null&&a.memoizedState===null&&n&&xf(a),tc(n);continue}else if(a!==null&&a.memoizedState!==null){n&&Sy(e),tc(n);continue}}a=e.child,(e.subtreeFlags&t)!==0&&a!==null?(a.return=e,Tt=a):(n&&Jv(e),tc(n))}}jn=null}function tc(e){for(;Tt!==null;){var t=Tt,n=e,a=t.alternate,r=t.flags;switch(t.tag){case 0:case 11:case 15:break;case 1:if((r&1024)!==0&&a!==null){n=void 0,r=a.memoizedProps,a=a.memoizedState;var o=t.stateNode;try{var i=ii(t.type,r);n=o.getSnapshotBeforeUpdate(i,a),o.__reactInternalSnapshotBeforeUpdate=n}catch(l){Ae(t,t.return,l)}}break;case 3:if((r&1024)!==0){if(a=t.stateNode.containerInfo,n=a.nodeType,n===9)Df(a);else if(n===1)switch(a.nodeName){case"HEAD":case"HTML":case"BODY":Df(a);break;default:a.textContent=""}}break;case 5:case 26:case 27:case 6:case 4:case 17:break;case 30:n&&a!==null&&(n=Nr(a.memoizedProps,a.stateNode),r=t.memoizedProps,r=Br(r.default,r.update),r!=="none"&&Bl(a,n,r,a.memoizedState=[],!0));break;default:if((r&1024)!==0)throw Error(z(163))}if(a=t.sibling,a!==null){a.return=t.return,Tt=a;break}Tt=t.return}}function n1(e,t,n){var a=n.flags;switch(n.tag){case 0:case 11:case 15:qa(e,n),a&4&&Js(5,n);break;case 1:if(qa(e,n),a&4)if(e=n.stateNode,t===null)try{e.componentDidMount()}catch(i){Ae(n,n.return,i)}else{var r=ii(n.type,t.memoizedProps);t=t.memoizedState;try{e.componentDidUpdate(r,t,e.__reactInternalSnapshotBeforeUpdate)}catch(i){Ae(n,n.return,i)}}a&64&&Fv(n),a&512&&Va(n,n.return);break;case 3:if(qa(e,n),a&64&&(e=n.updateQueue,e!==null)){if(t=null,n.child!==null)switch(n.child.tag){case 27:case 5:t=n.child.stateNode;break;case 1:t=n.child.stateNode}try{rv(e,t)}catch(i){Ae(n,n.return,i)}}break;case 27:t===null&&a&4&&Pv(n);case 26:case 5:qa(e,n),t===null&&a&4&&ff(n),a&512&&Va(n,n.return);break;case 12:qa(e,n);break;case 31:qa(e,n),a&4&&i1(e,n);break;case 13:qa(e,n),a&4&&l1(e,n),a&64&&(e=n.memoizedState,e!==null&&(e=e.dehydrated,e!==null&&(n=w6.bind(null,n),e3(e,n))));break;case 22:if(a=n.memoizedState!==null||St,!a){var o=t!==null&&t.memoizedState!==null||Se;t=St,r=Se,St=a,(Se=o)&&!r?(a=2,(n.subtreeFlags&8772)!==0&&(a|=1),Ea(e,n,a)):qa(e,n),St=t,Se=r}break;case 30:qa(e,n),a&512&&Va(n,n.return);break;case 7:a&512&&Va(n,n.return);default:qa(e,n)}}function wf(e,t){for(e=e.child;e!==null;)a1(e,t),e=e.sibling}function a1(e,t){switch(e.tag){case 5:case 26:try{var n=e.stateNode;if(t){var a=n.style;typeof a.setProperty=="function"?a.setProperty("display","none","important"):a.display="none"}else{var r=e.stateNode,o=e.memoizedProps.style,i=o!=null&&o.hasOwnProperty("display")?o.display:null;r.style.display=i==null||typeof i=="boolean"?"":(""+i).trim()}}catch(s){Ae(e,e.return,s)}kf(e,t);break;case 6:try{e.stateNode.nodeValue=t?"":e.memoizedProps,be=!0}catch(s){Ae(e,e.return,s)}break;case 18:try{var l=e.stateNode;t?Iy(l,!0):Iy(e.stateNode,!1)}catch(s){Ae(e,e.return,s)}break;case 22:case 23:e.memoizedState===null&&wf(e,t);break;default:wf(e,t)}}function kf(e,t){if(e.subtreeFlags&67108864)for(e=e.child;e!==null;){e:{var n=e,a=t;switch(n.tag){case 4:a1(n,a);break e;case 22:n.memoizedState===null&&kf(n,a);break e;default:kf(n,a)}}e=e.sibling}}function r1(e){var t=e.alternate;t!==null&&(e.alternate=null,r1(t)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(t=e.stateNode,t!==null&&ad(t)),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}var Ye=null,Tn=!1;function Ca(e,t,n){for(n=n.child;n!==null;)o1(e,t,n),n=n.sibling}function o1(e,t,n){if(Gn&&typeof Gn.onCommitFiberUnmount=="function")try{Gn.onCommitFiberUnmount(Vs,n)}catch{}switch(n.tag){case 26:Se||Lt(n,t),Ca(e,t,n),n.memoizedState?n.memoizedState.count--:n.stateNode&&!Se&&(n=n.stateNode,n.parentNode.removeChild(n));break;case 27:Se||Lt(n,t),Ns(n);var a=Ye,r=Tn;wo(n.type)&&(Ye=n.stateNode,Tn=!1),Ca(e,t,n),V1(n.stateNode,n.type,n.memoizedProps),Ye=a,Tn=r;break;case 5:Se||Lt(n,t),Ns(n);case 6:if(n.tag===6&&Ns(n),a=Ye,r=Tn,Ye=null,Ca(e,t,n),Ye=a,Tn=r,Ye!==null)if(Tn)try{(Ye.nodeType===9?Ye.body:Ye.nodeName==="HTML"?Ye.ownerDocument.body:Ye).removeChild(n.stateNode),be=!0}catch(o){Ae(n,t,o)}else try{Ye.removeChild(n.stateNode),be=!0}catch(o){Ae(n,t,o)}break;case 18:Ye!==null&&(Tn?(e=Ye,jy(e.nodeType===9?e.body:e.nodeName==="HTML"?e.ownerDocument.body:e,n.stateNode),Cl(e)):jy(Ye,n.stateNode));break;case 4:a=Ye,r=Tn,Ye=n.stateNode.containerInfo,Tn=!0,Ca(e,t,n),Ye=a,Tn=r;break;case 0:case 11:case 14:case 15:xo(2,n,t),Se||xo(4,n,t),Ca(e,t,n);break;case 1:Se||(Lt(n,t),a=n.stateNode,typeof a.componentWillUnmount=="function"&&Zv(n,t,a)),Ca(e,t,n);break;case 21:Ca(e,t,n);break;case 22:Se=(a=Se)||n.memoizedState!==null,Ca(e,t,n),Se=a;break;case 30:Lt(n,t),Ca(e,t,n);break;case 7:Se||Lt(n,t),Ca(e,t,n);break;default:Ca(e,t,n)}}function i1(e,t){if(t.memoizedState===null&&(e=t.alternate,e!==null&&(e=e.memoizedState,e!==null))){e=e.dehydrated;try{Cl(e)}catch(n){Ae(t,t.return,n)}}}function l1(e,t){if(t.memoizedState===null&&(e=t.alternate,e!==null&&(e=e.memoizedState,e!==null&&(e=e.dehydrated,e!==null))))try{Cl(e)}catch(n){Ae(t,t.return,n)}}function c6(e){switch(e.tag){case 31:case 13:case 19:var t=e.stateNode;return t===null&&(t=e.stateNode=new Ny),t;case 22:return e=e.stateNode,t=e._retryCache,t===null&&(t=e._retryCache=new Ny),t;default:throw Error(z(435,e.tag))}}function nc(e,t){var n=c6(e);t.forEach(function(a){if(!n.has(a)){n.add(a);var r=k6.bind(null,e,a);a.then(r,r)}})}function cn(e,t,n){var a=t.deletions;if(a!==null)for(var r=0;r<a.length;r++){var o=a[r],i=e,l=t,s=l;e:for(;s!==null;){switch(s.tag){case 27:if(wo(s.type)){Ye=s.stateNode,Tn=!1;break e}break;case 5:Ye=s.stateNode,Tn=!1;break e;case 3:case 4:Ye=s.stateNode.containerInfo,Tn=!0;break e}s=s.return}if(Ye===null)throw Error(z(160));o1(i,l,o),Ye=null,Tn=!1,i=o.alternate,i!==null&&(i.return=null),o.return=null}if(t.subtreeFlags&13886)for(t=t.child;t!==null;)s1(t,e,n),t=t.sibling}var Ma=null;function s1(e,t,n){var a=e.alternate,r=e.flags;switch(e.tag){case 0:case 11:case 14:case 15:if(r&4&&(a=e.updateQueue,a=a!==null?a.events:null,a!==null))for(var o=0;o<a.length;o++){var i=a[o];i.ref.impl=i.nextImpl}cn(t,e,n),dn(e),r&4&&(xo(3,e,e.return),Js(3,e),xo(5,e,e.return));break;case 1:cn(t,e,n),dn(e),r&512&&(Se||a===null||Lt(a,a.return)),r&64&&St&&(e=e.updateQueue,e!==null&&(t=e.callbacks,t!==null&&(n=e.shared.hiddenCallbacks,e.shared.hiddenCallbacks=n===null?t:n.concat(t))));break;case 26:if(o=Ma,cn(t,e,n),dn(e),r&512&&(Se||a===null||Lt(a,a.return)),r&4)if(r=a!==null?a.memoizedState:null,n=e.memoizedState,a===null)if(n===null)if(e.stateNode===null)if(St)e.stateNode=L1(e.type,e.memoizedProps,t.containerInfo,e);else{e:{t=e.type,n=e.memoizedProps,r=o.ownerDocument||o;t:switch(t){case"title":a=r.getElementsByTagName("title")[0],(!a||a[Zs]||a[Dt]||a.namespaceURI==="http://www.w3.org/2000/svg"||a.hasAttribute("itemprop"))&&(a=r.createElement(t),r.head.insertBefore(a,r.querySelector("head > title"))),jt(a,t,n),a[Dt]=e,Nt(a),t=a;break e;case"link":if(o=Zy("link","href",r).get(t+(n.href||""))){for(i=0;i<o.length;i++)if(a=o[i],a.getAttribute("href")===(n.href==null||n.href===""?null:n.href)&&a.getAttribute("rel")===(n.rel==null?null:n.rel)&&a.getAttribute("title")===(n.title==null?null:n.title)&&a.getAttribute("crossorigin")===(n.crossOrigin==null?null:n.crossOrigin)){o.splice(i,1);break t}}a=r.createElement(t),jt(a,t,n),r.head.appendChild(a);break;case"meta":if(o=Zy("meta","content",r).get(t+(n.content||""))){for(i=0;i<o.length;i++)if(a=o[i],a.getAttribute("content")===(n.content==null?null:""+n.content)&&a.getAttribute("name")===(n.name==null?null:n.name)&&a.getAttribute("property")===(n.property==null?null:n.property)&&a.getAttribute("http-equiv")===(n.httpEquiv==null?null:n.httpEquiv)&&a.getAttribute("charset")===(n.charSet==null?null:n.charSet)){o.splice(i,1);break t}}a=r.createElement(t),jt(a,t,n),r.head.appendChild(a);break;default:throw Error(z(468,t))}a[Dt]=e,Nt(a),t=a}e.stateNode=t}else St||Uf(o,e.type,e.stateNode);else e.stateNode=Fy(o,n,e.memoizedProps);else r!==n?(r===null?(t=a.stateNode,t===null||Se||t.parentNode.removeChild(t)):r.count--,n===null?St||Uf(o,e.type,e.stateNode):Fy(o,n,e.memoizedProps)):n===null&&e.stateNode!==null&&yh(e,e.memoizedProps,a.memoizedProps);break;case 27:cn(t,e,n),dn(e),r&512&&(Se||a===null||Lt(a,a.return)),a!==null&&r&4&&yh(e,e.memoizedProps,a.memoizedProps);break;case 5:if(o=Ga,Ga=!1,cn(t,e,n),Ga=o,dn(e),r&512&&(Se||a===null||Lt(a,a.return)),e.flags&32){t=e.stateNode;try{gl(t,""),be=!0}catch(c){Ae(e,e.return,c)}}r&4&&e.stateNode!=null&&(t=e.memoizedProps,yh(e,t,a!==null?a.memoizedProps:t)),r&1024&&(wh=!0);break;case 6:if(cn(t,e,n),dn(e),r&4){if(e.stateNode===null)throw Error(z(162));t=e.memoizedProps,n=e.stateNode;try{n.nodeValue=t,be=!0}catch(c){Ae(e,e.return,c)}}break;case 3:if(be=!1,Sc=null,o=Ma,Ma=Is(t.containerInfo),cn(t,e,n),Ma=o,dn(e),r&4&&a!==null&&a.memoizedState.isDehydrated)try{Cl(t.containerInfo)}catch(c){Ae(e,e.return,c)}wh&&(wh=!1,u1(e)),be=!1;break;case 4:r=Ga,Ga=St,a=Bx(),o=Ma,Ma=Is(e.stateNode.containerInfo),cn(t,e,n),dn(e),Ma=o,be&&bs&&(Kc=!0),be=a,Ga=r;break;case 12:cn(t,e,n),dn(e);break;case 31:cn(t,e,n),dn(e),r&4&&(t=e.updateQueue,t!==null&&(e.updateQueue=null,nc(e,t)));break;case 13:cn(t,e,n),dn(e),e.child.flags&8192&&e.memoizedState!==null!=(a!==null&&a.memoizedState!==null)&&(md=Yn()),r&4&&(t=e.updateQueue,t!==null&&(e.updateQueue=null,nc(e,t)));break;case 22:o=e.memoizedState!==null,i=a!==null&&a.memoizedState!==null;var l=St,s=Se,u=Ga;St=l||o,Ga=u||o,Se=s||i,cn(t,e,n),Se=s,Ga=u,St=l,dn(e),r&8192&&(t=e.stateNode,t._visibility=o?t._visibility&-2:t._visibility|1,!o||a===null||i||St||Se||(t=i||Se,n=St,a=Se,St=o||St,Se=t,Fr(e,2),St=n,Se=a),!o&&Ga||wf(e,o)),r&4&&(t=e.updateQueue,t!==null&&(n=t.retryQueue,n!==null&&(t.retryQueue=null,nc(e,n))));break;case 19:cn(t,e,n),dn(e),r&4&&(t=e.updateQueue,t!==null&&(e.updateQueue=null,nc(e,t)));break;case 30:r&512&&(Se||a===null||Lt(a,a.return)),r=Bx(),o=bs,i=(n&335544064)===n,l=e.memoizedProps,bs=i&&Br(l.default,l.update)!=="none",cn(t,e,n),dn(e),i&&a!==null&&be&&(e.flags|=4),bs=o,be=r;break;case 21:break;case 7:r&512&&(Se||a===null||Lt(a,a.return)),a&&a.stateNode!==null&&(a.stateNode._fragmentFiber=e);default:cn(t,e,n),dn(e)}}function dn(e){var t=e.flags;if(t&2){try{for(var n,a=e.return;a!==null;){if(Qv(a)){n=a;break}a=a.return}a=null;for(var r=e.return;r!==null;){if(Nb(r)){var o=r.stateNode;a===null?a=[o]:a.push(o)}if(Tb(r))break;r=r.return}var i=a;if(n==null)throw Error(z(160));switch(n.tag){case 27:var l=n.stateNode,s=vh(e);qc(e,s,l,i);break;case 5:var u=n.stateNode;n.flags&32&&(gl(u,""),n.flags&=-33);var c=vh(e);qc(e,c,u,i);break;case 3:case 4:var p=n.stateNode.containerInfo,d=vh(e);bf(e,d,p,i);break;default:throw Error(z(161))}}catch(h){Ae(e,e.return,h)}e.flags&=-3}t&4096&&(e.flags&=-4097)}function u1(e){if(e.subtreeFlags&1024)for(e=e.child;e!==null;){var t=e;u1(t),t.tag===5&&t.flags&1024&&(t=t.stateNode,Al=!0,t.reset(),Al=!1),e=e.sibling}}function Gi(e,t){if(t.subtreeFlags&9270)for(t=t.child;t!==null;)c1(t,e),t=t.sibling;else t1(t,!1)}function c1(e,t){var n=e.alternate;if(n===null)mf(e,!1);else switch(e.tag){case 3:if(vf=Xa=!1,Ty(),Gi(t,e),!Xa&&!Kc){if(e=Ka,e!==null)for(var a=0;a<e.length;a+=3){n=e[a];var r=e[a+1];H1(n,e[a+2]),n=n.ownerDocument.documentElement,n!==null&&n.animate({opacity:[0,0],pointerEvents:["none","none"]},{duration:0,fill:"forwards",pseudoElement:"::view-transition-group("+r+")"})}e=t.containerInfo,e=e.nodeType===9?e.documentElement:e.ownerDocument.documentElement,e!==null&&e.style.viewTransitionName===""&&(e.style.viewTransitionName="none",e.animate({opacity:[0,0],pointerEvents:["none","none"]},{duration:0,fill:"forwards",pseudoElement:"::view-transition-group(root)"}),e.animate({width:[0,0],height:[0,0]},{duration:0,fill:"forwards",pseudoElement:"::view-transition"})),vf=!0}Ka=null;break;case 5:Gi(t,e);break;case 4:a=Xa,Xa=!1,Gi(t,e),Xa&&(Kc=!0),Xa=a;break;case 22:e.memoizedState===null&&(n.memoizedState!==null?mf(e,!1):Gi(t,e));break;case 30:a=Xa,r=Ty(),Xa=!1,Gi(t,e),Xa&&(e.flags|=4);var o=e.memoizedProps,i=e.stateNode;t=Nr(o,i),i=Nr(n.memoizedProps,i);var l=Br(o.default,o.update);l==="none"?t=!1:(o=n.memoizedState,n.memoizedState=null,n=e.child,An=0,t=Ab(e,n,t,i,l,o,!0),An!==(o===null?0:o.length)&&(e.flags|=32)),(e.flags&4)!==0&&t?(vl(e,e.memoizedProps.onUpdate),Ka=r):r!==null&&(r.push.apply(r,Ka),Ka=r),Xa=(e.flags&32)!==0?!0:a;break;default:Gi(t,e)}}function qa(e,t){if(t.subtreeFlags&8772)for(t=t.child;t!==null;)n1(e,t.alternate,t),t=t.sibling}function Fr(e,t){for(e=e.child;e!==null;){var n=e,a=t;switch(n.tag){case 0:case 11:case 14:case 15:xo(4,n,n.return),Fr(n,a);break;case 1:Lt(n,n.return);var r=n.stateNode;typeof r.componentWillUnmount=="function"&&Zv(n,n.return,r),Fr(n,a);break;case 27:(a&2)!==0&&V1(n.stateNode,n.type,n.memoizedProps);case 5:Lt(n,n.return),n.tag!==5&&n.tag!==27||Ns(n),Fr(n,a);break;case 6:Ns(n);break;case 26:Lt(n,n.return),r=n.stateNode,n.memoizedState!==null||r===null||Se||r.parentNode.removeChild(r),Fr(n,a);break;case 22:n.memoizedState===null&&Fr(n,a);break;case 30:Lt(n,n.return),Fr(n,a);break;case 7:Lt(n,n.return);default:Fr(n,a)}e=e.sibling}}function Ea(e,t,n){for(n=(t.subtreeFlags&8772)!==0?n:n&-2,t=t.child;t!==null;){var a=t.alternate,r=e,o=t,i=o.flags,l=(n&1)!==0;switch(o.tag){case 0:case 11:case 15:Ea(r,o,n),Js(4,o);break;case 1:if(Ea(r,o,n),a=o,r=a.stateNode,typeof r.componentDidMount=="function")try{r.componentDidMount()}catch(c){Ae(a,a.return,c)}if(a=o,r=a.updateQueue,r!==null){var s=a.stateNode;try{var u=r.shared.hiddenCallbacks;if(u!==null)for(r.shared.hiddenCallbacks=null,r=0;r<u.length;r++)av(u[r],s)}catch(c){Ae(a,a.return,c)}}l&&i&64&&Fv(o),Va(o,o.return);break;case 27:(n&2)!==0&&Pv(o);case 5:o.tag!==5&&o.tag!==27||ky(o),Ea(r,o,n),l&&a===null&&i&4&&ff(o),Va(o,o.return);break;case 6:ky(o);break;case 26:s=o.stateNode,o.memoizedState!==null||s===null||St||Uf(Is(s.ownerDocument),o.type,s),Ea(r,o,n),l&&a===null&&i&4&&ff(o),Va(o,o.return);break;case 12:Ea(r,o,n);break;case 31:Ea(r,o,n),l&&i&4&&i1(r,o);break;case 13:Ea(r,o,n),l&&i&4&&l1(r,o);break;case 22:o.memoizedState===null&&Ea(r,o,n),Va(o,o.return);break;case 30:Ea(r,o,n),Va(o,o.return);break;case 7:Va(o,o.return);default:Ea(r,o,n)}t=t.sibling}}function Cb(e,t){var n=null;e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(n=e.memoizedState.cachePool.pool),e=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(e=t.memoizedState.cachePool.pool),e!==n&&(e!=null&&e.refCount++,n!=null&&Ps(n))}function Eb(e,t){e=null,t.alternate!==null&&(e=t.alternate.memoizedState.cache),t=t.memoizedState.cache,t!==e&&(t.refCount++,e!=null&&Ps(e))}function Jn(e,t,n,a){var r=(n&335544064)===n;if(t.subtreeFlags&(r?10262:10256))for(t=t.child;t!==null;)d1(e,t,n,a),t=t.sibling;else r&&e1(t)}function d1(e,t,n,a){var r=(n&335544064)===n;r&&t.alternate===null&&t.return!==null&&t.return.alternate!==null&&yc(t);var o=t.flags;switch(t.tag){case 0:case 11:case 15:Jn(e,t,n,a),o&2048&&Js(9,t);break;case 1:Jn(e,t,n,a);break;case 3:Jn(e,t,n,a),r&&vf&&(e=e.containerInfo,e=e.nodeType===9?e.body:e.nodeName==="HTML"?e.ownerDocument.body:e,e.style.viewTransitionName==="root"&&(e.style.viewTransitionName=""),e=e.ownerDocument.documentElement,e!==null&&e.style.viewTransitionName==="none"&&(e.style.viewTransitionName="")),o&2048&&(o=null,t.alternate!==null&&(o=t.alternate.memoizedState.cache),t=t.memoizedState.cache,t!==o&&(t.refCount++,o!=null&&Ps(o)));break;case 12:if(o&2048){Jn(e,t,n,a),o=t.stateNode;try{var i=t.memoizedProps,l=i.id,s=i.onPostCommit;typeof s=="function"&&s(l,t.alternate===null?"mount":"update",o.passiveEffectDuration,-0)}catch(u){Ae(t,t.return,u)}}else Jn(e,t,n,a);break;case 31:Jn(e,t,n,a);break;case 13:Jn(e,t,n,a);break;case 23:break;case 22:i=t.stateNode,l=t.alternate,t.memoizedState!==null?(r&&l!==null&&l.memoizedState===null&&yc(l),i._visibility&2?Jn(e,t,n,a):As(e,t)):(r&&l!==null&&l.memoizedState!==null&&yc(t),i._visibility&2?Jn(e,t,n,a):(i._visibility|=2,qi(e,t,n,a,(t.subtreeFlags&10256)!==0||!1))),o&2048&&Cb(l,t);break;case 24:Jn(e,t,n,a),o&2048&&Eb(t.alternate,t);break;case 30:r&&(o=t.alternate,o!==null&&(er(o.child,!0),er(t.child,!0))),Jn(e,t,n,a);break;default:Jn(e,t,n,a)}}function qi(e,t,n,a,r){for(r=r&&((t.subtreeFlags&10256)!==0||!1),t=t.child;t!==null;){var o=e,i=t,l=n,s=a,u=i.flags;switch(i.tag){case 0:case 11:case 15:qi(o,i,l,s,r),Js(8,i);break;case 23:break;case 22:var c=i.stateNode;i.memoizedState!==null?c._visibility&2?qi(o,i,l,s,r):As(o,i):(c._visibility|=2,qi(o,i,l,s,r)),r&&u&2048&&Cb(i.alternate,i);break;case 24:qi(o,i,l,s,r),r&&u&2048&&Eb(i.alternate,i);break;default:qi(o,i,l,s,r)}t=t.sibling}}function As(e,t){if(t.subtreeFlags&10256)for(t=t.child;t!==null;){var n=e,a=t,r=a.flags;switch(a.tag){case 22:As(n,a),r&2048&&Cb(a.alternate,a);break;case 24:As(n,a),r&2048&&Eb(a.alternate,a);break;default:As(n,a)}t=t.sibling}}var Vo=8192;function Go(e,t,n){if(e.subtreeFlags&Vo)for(e=e.child;e!==null;)p1(e,t,n),e=e.sibling}function p1(e,t,n){switch(e.tag){case 26:Go(e,t,n),e.flags&Vo&&(e.memoizedState!==null?f3(n,Ma,e.memoizedState,e.memoizedProps):(e=e.stateNode,(t&335544128)===t&&Py(n,e)));break;case 5:Go(e,t,n),e.flags&Vo&&(e=e.stateNode,(t&335544128)===t&&Py(n,e));break;case 3:case 4:var a=Ma;Ma=Is(e.stateNode.containerInfo),Go(e,t,n),Ma=a;break;case 22:e.memoizedState===null&&(a=e.alternate,a!==null&&a.memoizedState!==null?(a=Vo,Vo=16777216,Go(e,t,n),Vo=a):Go(e,t,n));break;case 30:if((e.flags&Vo)!==0&&(a=e.memoizedProps.name,a!=null&&a!=="auto")){var r=e.stateNode;r.paired=null,jn===null&&(jn=new Map),jn.set(a,r)}Go(e,t,n);break;default:Go(e,t,n)}}function h1(e){var t=e.alternate;if(t!==null&&(e=t.child,e!==null)){t.child=null;do t=e.sibling,e.sibling=null,e=t;while(e!==null)}}function ss(e){var t=e.deletions;if((e.flags&16)!==0){if(t!==null)for(var n=0;n<t.length;n++){var a=t[n];Tt=a,b1(a,e)}h1(e)}if(e.subtreeFlags&10256)for(e=e.child;e!==null;)f1(e),e=e.sibling}function f1(e){switch(e.tag){case 0:case 11:case 15:ss(e),e.flags&2048&&xo(9,e,e.return);break;case 3:ss(e);break;case 12:ss(e);break;case 22:var t=e.stateNode;e.memoizedState!==null&&t._visibility&2&&(e.return===null||e.return.tag!==13)?(t._visibility&=-3,vc(e)):ss(e);break;default:ss(e)}}function vc(e){var t=e.deletions;if((e.flags&16)!==0){if(t!==null)for(var n=0;n<t.length;n++){var a=t[n];Tt=a,b1(a,e)}h1(e)}for(e=e.child;e!==null;){switch(t=e,t.tag){case 0:case 11:case 15:xo(8,t,t.return),vc(t);break;case 22:n=t.stateNode,n._visibility&2&&(n._visibility&=-3,vc(t));break;default:vc(t)}e=e.sibling}}function b1(e,t){for(;Tt!==null;){var n=Tt;switch(n.tag){case 0:case 11:case 15:xo(8,n,t);break;case 23:case 22:if(n.memoizedState!==null&&n.memoizedState.cachePool!==null){var a=n.memoizedState.cachePool.pool;a!=null&&a.refCount++}break;case 24:Ps(n.memoizedState.cache)}if(a=n.child,a!==null)a.return=n,Tt=a;else e:for(n=e;Tt!==null;){a=Tt;var r=a.sibling,o=a.return;if(r1(a),a===n){Tt=null;break e}if(r!==null){r.return=o,Tt=r;break e}Tt=o}}}var d6={getCacheForType:function(e){var t=Ht(ut),n=t.data.get(e);return n===void 0&&(n=e(),t.data.set(e,n)),n},cacheSignal:function(){return Ht(ut).controller.signal}},p6=typeof WeakMap=="function"?WeakMap:Map,ye=0,Be=null,se=null,de=0,Te=0,Hn=null,to=!1,Ol=!1,Mb=!1,Mr=0,et=0,yo=0,Jo=0,Fc=0,In=0,yl=0,Cs=null,Nn=null,Sf=!1,md=0,m1=0,Zc=1/0,Qc=null,co=null,Ve=0,Ba=null,li=null,Ja=0,Tf=0,Nf=null,g1=null,pl=null,hl=null,fl=null,Es=0,wc=null;function qn(){return(ye&2)!==0&&de!==0?de&-de:W.T!==null?Bb():w0()}function x1(){if(In===0)if((de&536870912)===0||re){var e=Gu;Gu<<=1,(Gu&3932160)===0&&(Gu=262144),In=e}else In=536870912;return e=It.current,e!==null&&(e.flags|=32),In}function vl(e,t){if(t!=null){var n=e.stateNode,a=n.ref;a===null&&(a=n.ref=U1(Nr(e.memoizedProps,n))),hl===null&&(hl=[]),hl.push(t.bind(null,a))}}function En(e,t,n){(e===Be&&(Te===2||Te===9)||e.cancelPendingCommit!==null)&&(wl(e,0),no(e,de,In,!1)),Fs(e,n),((ye&2)===0||e!==Be)&&(e===Be&&((ye&2)===0&&(Jo|=n),et===4&&no(e,de,In,!1)),nr(e))}function y1(e,t,n){if((ye&6)!==0)throw Error(z(327));var a=!n&&(t&127)===0&&(t&e.expiredLanes)===0||Ks(e,t),r=a?b6(e,t):kh(e,t,!0),o=a;do{if(r===0){Ol&&!a&&no(e,t,0,!1);break}else{if(n=e.current.alternate,o&&!h6(n)){r=kh(e,t,!1),o=!1;continue}if(r===2){if(o=t,e.errorRecoveryDisabledLanes&o)var i=0;else i=e.pendingLanes&-536870913,i=i!==0?i:i&536870912?536870912:0;if(i!==0){t=i;e:{var l=e;r=Cs;var s=l.current.memoizedState.isDehydrated;if(s&&(wl(l,i).flags|=256),i=kh(l,i,!1),i!==2&&i!==6){if(Mb&&!s){l.errorRecoveryDisabledLanes|=o,Jo|=o,r=4;break e}o=Nn,Nn=r,o!==null&&(Nn===null?Nn=o:Nn.push.apply(Nn,o))}r=i}if(o=!1,r!==2)continue}}if(r===1){wl(e,0),no(e,t,0,!0);break}e:{switch(a=e,o=r,o){case 0:case 1:throw Error(z(345));case 4:if((t&4194048)!==t&&(t&62914560)!==t)break;case 6:no(a,t,In,!to);break e;case 2:Nn=null;break;case 3:case 5:break;default:throw Error(z(329))}if((t&62914560)===t&&(r=md+300-Yn(),10<r)){if(no(a,t,In,!to),nd(a,0,!0)!==0)break e;Ja=t,a.timeoutHandle=zb(Ay.bind(null,a,n,Nn,Qc,Sf,t,In,Jo,yl,to,o,"Throttled",-0,0),r);break e}Ay(a,n,Nn,Qc,Sf,t,In,Jo,yl,to,o,null,-0,0)}}break}while(!0);nr(e)}function Ay(e,t,n,a,r,o,i,l,s,u,c,p,d,h){e.timeoutHandle=-1;var f=t.subtreeFlags,x=(o&335544064)===o;if(p=null,(x||f&8192||(f&16785408)===16785408)&&(p={stylesheets:null,count:0,imgCount:0,imgBytes:0,suspenseyImages:[],waitingForImages:!0,waitingForViewTransition:!1,unsuspend:Za},jn=null,p1(t,o,p),x&&(f=p,x=e.containerInfo,x=(x.nodeType===9?x:x.ownerDocument).__reactViewTransition,x!=null&&(f.count++,f.waitingForViewTransition=!0,f=Ys.bind(f),x.finished.then(f,f))),f=(o&62914560)===o?md-Yn():(o&4194048)===o?m1-Yn():0,f=b3(p,f),f!==null)){Ja=o,e.cancelPendingCommit=f(Ey.bind(null,e,t,o,n,a,r,i,l,s,u,c,p,null,d,h)),no(e,o,i,!u);return}Ey(e,t,o,n,a,r,i,l,s,u,c,p)}function h6(e){for(var t=e;;){var n=t.tag;if((n===0||n===11||n===15)&&t.flags&16384&&(n=t.updateQueue,n!==null&&(n=n.stores,n!==null)))for(var a=0;a<n.length;a++){var r=n[a],o=r.getSnapshot;r=r.value;try{if(!Vn(o(),r))return!1}catch{return!1}}if(n=t.child,t.subtreeFlags&16384&&n!==null)n.return=t,t=n;else{if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return!0;t=t.return}t.sibling.return=t.return,t=t.sibling}}return!0}function no(e,t,n,a){t=m0(e,t),t&=~Fc,t&=~Jo,e.suspendedLanes|=t,e.pingedLanes&=~t,a&&(e.warmLanes|=t),a=e.expirationTimes;for(var r=t;0<r;){var o=31-Xn(r),i=1<<o;a[o]=-1,r&=~i}n!==0&&x0(e,n,t)}function gd(){return(ye&6)===0?(eu(0,!1),!1):!0}function Rb(){if(se!==null){if(Te===0)var e=se.return;else e=se,wr=pi=null,hb(e),ul=null,Ls=0,e=se;for(;e!==null;)Kv(e.alternate,e),e=e.return;se=null}}function wl(e,t){var n=e.timeoutHandle;return n!==-1&&(e.timeoutHandle=-1,L6(n)),n=e.cancelPendingCommit,n!==null&&(e.cancelPendingCommit=null,n()),Ja=0,Rb(),Be=e,se=n=kr(e.current,null),de=t,Te=0,Hn=null,to=!1,Ol=Ks(e,t),Mb=!1,yl=In=Fc=Jo=yo=et=0,Nn=Cs=null,Sf=!1,Mr=m0(e,t),ld(),n}function v1(e,t){ae=null,W.H=Yc,t===Rl||t===cd?(t=Jx(),Te=3):t===ob?(t=Jx(),Te=4):Te=t===wb?8:t!==null&&typeof t=="object"&&typeof t.then=="function"?6:1,Hn=t,se===null&&(et=1,Gc(e,ra(t,e.current)))}function w1(){var e=It.current;return e===null?!0:(de&4194048)===de?Pt===null:(de&62914560)===de||(de&536870912)!==0?e===Pt:!1}function k1(){var e=W.H;return W.H=Yc,e===null?Yc:e}function S1(){var e=W.A;return W.A=d6,e}function Pc(){et=4,to||(de&4194048)!==de&&It.current!==null||(Ol=!0),(yo&134217727)===0&&(Jo&134217727)===0||Be===null||no(Be,de,In,!1)}function kh(e,t,n){var a=ye;ye|=2;var r=k1(),o=S1();(Be!==e||de!==t)&&(Qc=null,wl(e,t)),t=!1;var i=et;e:do try{if(Te!==0&&se!==null){var l=se,s=Hn;switch(Te){case 8:Rb(),i=6;break e;case 3:case 2:case 9:case 6:It.current===null&&(t=!0);var u=Te;if(Te=0,Hn=null,rl(e,l,s,u),n&&Ol){i=0;break e}break;default:u=Te,Te=0,Hn=null,rl(e,l,s,u)}}f6(),i=et;break}catch(c){v1(e,c)}while(!0);return t&&e.shellSuspendCounter++,wr=pi=null,ye=a,W.H=r,W.A=o,se===null&&(Be=null,de=0,ld()),i}function f6(){for(;se!==null;)T1(se)}function b6(e,t){var n=ye;ye|=2;var a=k1(),r=S1();Be!==e||de!==t?(Qc=null,Zc=Yn()+500,wl(e,t)):Ol=Ks(e,t);e:do try{if(Te!==0&&se!==null){t=se;var o=Hn;t:switch(Te){case 1:Te=0,Hn=null,rl(e,t,o,1);break;case 2:case 9:if(Wx(o)){Te=0,Hn=null,Cy(t);break}t=function(){Te!==2&&Te!==9||Be!==e||(Te=7),nr(e)},o.then(t,t);break e;case 3:Te=7;break e;case 4:Te=5;break e;case 7:Wx(o)?(Te=0,Hn=null,Cy(t)):(Te=0,Hn=null,rl(e,t,o,7));break;case 5:var i=null;switch(se.tag){case 26:i=se.memoizedState;case 5:case 27:var l=se;if(i?Z1(i):l.stateNode.complete){Te=0,Hn=null;var s=l.sibling;if(s!==null)se=s;else{var u=l.return;u!==null?(se=u,xd(u)):se=null}break t}}Te=0,Hn=null,rl(e,t,o,5);break;case 6:Te=0,Hn=null,rl(e,t,o,6);break;case 8:Rb(),et=6;break e;default:throw Error(z(462))}}m6();break}catch(c){v1(e,c)}while(!0);return wr=pi=null,W.H=a,W.A=r,ye=n,se!==null?0:(Be=null,de=0,ld(),et)}function m6(){for(;se!==null&&!zA();)T1(se)}function T1(e){var t=Vv(e.alternate,e,Mr);e.memoizedProps=e.pendingProps,t===null?xd(e):se=t}function Cy(e){var t=e,n=t.alternate;switch(t.tag){case 15:case 0:t=by(n,t,t.pendingProps,t.type,void 0,de);break;case 11:t=by(n,t,t.pendingProps,t.type.render,t.ref,de);break;case 5:hb(t);var a=t;a===At&&(re?(Lc(a),a.tag===5&&a.stateNode!=null&&(De=a.stateNode)):(Lc(a),re=!0));default:Kv(n,t),t=se=F0(t,Mr),t=Vv(n,t,Mr)}e.memoizedProps=e.pendingProps,t===null?xd(e):se=t}function rl(e,t,n,a){wr=pi=null,hb(t),ul=null,Ls=0;var r=t.return;try{if(a6(e,r,t,n,de)){et=1,Gc(e,ra(n,e.current)),se=null;return}}catch(o){if(r!==null)throw se=r,o;et=1,Gc(e,ra(n,e.current)),se=null;return}t.flags&32768?(re||a===1?e=!0:Ol||(de&536870912)!==0?e=!1:(to=e=!0,(a===2||a===9||a===3||a===6)&&(a=It.current,a!==null&&a.tag===13&&(a.flags|=16384))),N1(t,e)):xd(t)}function xd(e){var t=e;do{if((t.flags&32768)!==0){N1(t,to);return}e=t.return;var n=l6(t.alternate,t,Mr);if(n!==null){se=n;return}if(t=t.sibling,t!==null){se=t;return}se=t=e}while(t!==null);et===0&&(et=5)}function N1(e,t){do{var n=s6(e.alternate,e);if(n!==null){n.flags&=32767,se=n;return}if(n=e.return,n!==null&&(n.flags|=32768,n.subtreeFlags=0,n.deletions=null),!t&&(e=e.sibling,e!==null)){se=e;return}se=e=n}while(e!==null);et=6,se=null}function Ey(e,t,n,a,r,o,i,l,s,u,c,p){e.cancelPendingCommit=null;do yd();while(Ve!==0);if((ye&6)!==0)throw Error(z(327));if(t!==null){if(t===e.current)throw Error(z(177));e===Be&&(se=Be=null,de=0),li=t,Ba=e,Ja=n,Nf=r,g1=a,g6(e,t,n,i,l,s,p)}}function g6(e,t,n,a,r,o,i){var l=t.lanes|t.childLanes;if(Tf=l,l|=Jf,GA(e,n,l,a,r,o),hl=null,(n&335544064)===n?(fl=qC(e),a=10262):(fl=null,a=10256),(t.subtreeFlags&a)!==0||(t.flags&a)!==0?(e.callbackNode=null,e.callbackPriority=0,S6(Rc,function(){return Mf(),null})):(e.callbackNode=null,e.callbackPriority=0),Vc=!1,a=(t.flags&13878)!==0,(t.subtreeFlags&13878)!==0||a){a=W.T,W.T=null,r=ve.p,ve.p=2,o=ye,ye|=4;try{u6(e,t,n)}finally{ye=o,ve.p=r,W.T=a}}Ve=1,Vc?pl=I6(i,e.containerInfo,fl,Af,Cf,y6,Ef,Mf,x6,null,null):(Af(),Cf(),Ef())}function x6(e){if(Ve!==0){var t=Ba.onRecoverableError;t(e,{componentStack:null})}}function y6(){Ve===3&&(Ve=0,c1(li,Ba),Ve=4)}function Af(){if(Ve===1){Ve=0;var e=Ba,t=li,n=Ja,a=(t.flags&13878)!==0;if((t.subtreeFlags&13878)!==0||a){a=W.T,W.T=null;var r=ve.p;ve.p=2;var o=ye;ye|=4;try{bs=Kc=!1,s1(t,e,n),n=zf;var i=j0(e.containerInfo),l=n.focusedElem,s=n.selectionRange;if(i!==l&&l&&l.ownerDocument&&U0(l.ownerDocument.documentElement,l)){if(s!==null&&Wf(l)){var u=s.start,c=s.end;if(c===void 0&&(c=u),"selectionStart"in l)l.selectionStart=u,l.selectionEnd=Math.min(c,l.value.length);else{var p=l.ownerDocument||document,d=p&&p.defaultView||window;if(d.getSelection){var h=d.getSelection(),f=l.textContent.length,x=Math.min(s.start,f),v=s.end===void 0?x:Math.min(s.end,f);!h.extend&&x>v&&(i=v,v=x,x=i);var g=Xx(l,x),m=Xx(l,v);if(g&&m&&(h.rangeCount!==1||h.anchorNode!==g.node||h.anchorOffset!==g.offset||h.focusNode!==m.node||h.focusOffset!==m.offset)){var b=p.createRange();b.setStart(g.node,g.offset),h.removeAllRanges(),x>v?(h.addRange(b),h.extend(m.node,m.offset)):(b.setEnd(m.node,m.offset),h.addRange(b))}}}}for(p=[],h=l;h=h.parentNode;)h.nodeType===1&&p.push({element:h,left:h.scrollLeft,top:h.scrollTop});for(typeof l.focus=="function"&&l.focus(),l=0;l<p.length;l++){var y=p[l];y.element.scrollLeft=y.left,y.element.scrollTop=y.top}}Al=!!Of,zf=Of=null}finally{ye=o,ve.p=r,W.T=a}}e.current=t,Ve=2}}function Cf(){if(Ve===2){Ve=0;var e=Ba,t=li,n=(t.flags&8772)!==0;if((t.subtreeFlags&8772)!==0||n){n=W.T,W.T=null;var a=ve.p;ve.p=2;var r=ye;ye|=4;try{n1(e,t.alternate,t)}finally{ye=r,ve.p=a,W.T=n}}Ve=3}}function Ef(){if(Ve===4||Ve===3){Ve=0;var e=pl;pl=null,_A();var t=Ba,n=li,a=Ja,r=g1,o=(a&335544064)===a?10262:10256;if((n.subtreeFlags&o)!==0||(n.flags&o)!==0?Ve=5:(Ve=0,li=Ba=null,A1(t,t.pendingLanes)),o=t.pendingLanes,o===0&&(co=null),Vf(a),n=n.stateNode,Gn&&typeof Gn.onCommitFiberRoot=="function")try{Gn.onCommitFiberRoot(Vs,n,void 0,(n.current.flags&128)===128)}catch{}if(r!==null){n=W.T,o=ve.p,ve.p=2,W.T=null;try{for(var i=t.onRecoverableError,l=0;l<r.length;l++){var s=r[l];i(s.value,{componentStack:s.stack})}}finally{W.T=n,ve.p=o}}if(r=hl,i=fl,fl=null,r!==null&&(hl=null,i===null&&(i=[]),e!==null))for(s=0;s<r.length;s++)n=(0,r[s])(i),n!==void 0&&e.finished.finally(n);(Ja&3)!==0&&yd(),nr(t),o=t.pendingLanes,(a&261930)!==0&&(o&42)!==0?t===wc?Es++:(Es=0,wc=t):(Es=0,wc=null),eu(0,!1)}}function A1(e,t){(e.pooledCacheLanes&=t)===0&&(t=e.pooledCache,t!=null&&(e.pooledCache=null,Ps(t)))}function yd(){return pl!==null&&(pl.skipTransition(),pl=null),Af(),Cf(),Ef(),Mf()}function Mf(){if(Ve!==5)return!1;var e=Ba,t=Tf;Tf=0;var n=Vf(Ja),a=W.T,r=ve.p;try{ve.p=32>n?32:n,W.T=null,n=Nf,Nf=null;var o=Ba,i=Ja;if(Ve=0,li=Ba=null,Ja=0,(ye&6)!==0)throw Error(z(331));var l=ye;if(ye|=4,f1(o.current),d1(o,o.current,i,n),ye=l,eu(0,!1),Gn&&typeof Gn.onPostCommitFiberRoot=="function")try{Gn.onPostCommitFiberRoot(Vs,o)}catch{}return!0}finally{ve.p=r,W.T=a,A1(e,t)}}function My(e,t,n){t=ra(n,t),t=sf(e.stateNode,t,2),e=lo(e,t,2),e!==null&&(Fs(e,2),nr(e))}function Ae(e,t,n){if(e.tag===3)My(e,e,n);else for(;t!==null;){if(t.tag===3){My(t,e,n);break}else if(t.tag===1){var a=t.stateNode;if(typeof t.type.getDerivedStateFromError=="function"||typeof a.componentDidCatch=="function"&&(co===null||!co.has(a))){e=ra(n,e),n=Iv(2),a=lo(t,n,2),a!==null&&(Yv(n,a,t,e),Fs(a,2),nr(a));break}}t=t.return}}function Sh(e,t,n){var a=e.pingCache;if(a===null){a=e.pingCache=new p6;var r=new Set;a.set(t,r)}else r=a.get(t),r===void 0&&(r=new Set,a.set(t,r));r.has(n)||(Mb=!0,r.add(n),e=v6.bind(null,e,t,n),t.then(e,e))}function v6(e,t,n){var a=e.pingCache;a!==null&&a.delete(t),e.pingedLanes|=e.suspendedLanes&n,e.warmLanes&=~n,Be===e&&(de&n)===n&&((et===4||et===3&&(de&62914560)===de&&300>Yn()-md)&&(ye&2)===0?wl(e,0):Fc|=n,yl===de&&(yl=0)),nr(e)}function C1(e,t){t===0&&(t=g0()),e=di(e,t),e!==null&&(Fs(e,t),nr(e))}function w6(e){var t=e.memoizedState,n=0;t!==null&&(n=t.retryLane),C1(e,n)}function k6(e,t){var n=0;switch(e.tag){case 31:case 13:var a=e.stateNode,r=e.memoizedState;r!==null&&(n=r.retryLane);break;case 19:a=e.stateNode;break;case 22:a=e.stateNode._retryCache;break;default:throw Error(z(314))}a!==null&&a.delete(t),C1(e,n)}function S6(e,t){return Xf(e,t)}var kl=null,Vi=null,Rf=!1,Wc=!1,Th=!1,ao=0;function nr(e){e!==Vi&&e.next===null&&(Vi===null?kl=Vi=e:Vi=Vi.next=e),Wc=!0,Rf||(Rf=!0,N6())}function eu(e,t){if(!Th&&Wc){Th=!0;do for(var n=!1,a=kl;a!==null;){if(!t)if(e!==0){var r=a.pendingLanes;if(r===0)var o=0;else{var i=a.suspendedLanes,l=a.pingedLanes;o=(1<<31-Xn(42|e)+1)-1,o&=r&~(i&~l),o=o&201326741?o&201326741|1:o?o|2:0}o!==0&&(n=!0,Ry(a,o))}else o=de,o=nd(a,a===Be?o:0,a.cancelPendingCommit!==null||a.timeoutHandle!==-1),(o&3)===0||Ks(a,o)||(n=!0,Ry(a,o));a=a.next}while(n);Th=!1}}function T6(){E1()}function E1(){Wc=Rf=!1;var e=0;ao!==0&&_6()&&(e=ao);for(var t=Yn(),n=null,a=kl;a!==null;){var r=a.next,o=M1(a,t);o===0?(a.next=null,n===null?kl=r:n.next=r,r===null&&(Vi=n)):(n=a,(e!==0||(o&3)!==0)&&(Wc=!0)),a=r}Ve!==0&&Ve!==5||eu(e,!1),ao!==0&&(ao=0)}function M1(e,t){for(var n=e.suspendedLanes,a=e.pingedLanes,r=e.expirationTimes,o=e.pendingLanes&-62914561;0<o;){var i=31-Xn(o),l=1<<i,s=r[i];s===-1?((l&n)===0||(l&a)!==0)&&(r[i]=YA(l,t)):s<=t&&(e.expiredLanes|=l),o&=~l}if(t=Be,n=de,n=nd(e,e===t?n:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1),a=e.callbackNode,n===0||e===t&&(Te===2||Te===9)||e.cancelPendingCommit!==null)return a!==null&&a!==null&&nh(a),e.callbackNode=null,e.callbackPriority=0;if((n&3)===0||Ks(e,n)){if(t=n&-n,t===e.callbackPriority)return t;switch(a!==null&&nh(a),Vf(n)){case 2:case 8:n=f0;break;case 32:n=Rc;break;case 268435456:n=b0;break;default:n=Rc}return a=R1.bind(null,e),n=Xf(n,a),e.callbackPriority=t,e.callbackNode=n,t}return a!==null&&a!==null&&nh(a),e.callbackPriority=2,e.callbackNode=null,2}function R1(e,t){if(Ve!==0&&Ve!==5)return e.callbackNode=null,e.callbackPriority=0,null;var n=e.callbackNode;if(yd()&&e.callbackNode!==n)return null;var a=de;return a=nd(e,e===Be?a:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1),a===0?null:(y1(e,a,t),M1(e,Yn()),e.callbackNode!=null&&e.callbackNode===n?R1.bind(null,e):null)}function Ry(e,t){if(yd())return null;y1(e,t,!0)}function N6(){D6(function(){(ye&6)!==0?Xf(h0,T6):E1()})}function Bb(){if(ao===0){var e=ai;e===0&&(e=Yu,Yu<<=1,(Yu&261888)===0&&(Yu=256)),ao=e}return ao}function By(e){return e==null||typeof e=="symbol"||typeof e=="boolean"?null:typeof e=="function"?e:uc(e)}function A6(e,t,n,a,r){if(t==="submit"&&n&&n.stateNode===r){var o=By((r[Rn]||null).action),i=a.submitter;i&&(t=(t=i[Rn]||null)?By(t.formAction):i.getAttribute("formAction"),t!==null&&(o=t,i=null));var l=new rd("action","action",null,a,r);e.push({event:l,listeners:[{instance:null,listener:function(){if(a.defaultPrevented){if(ao!==0){var s=new FormData(r,i);of(n,{pending:!0,data:s,method:r.method,action:o},null,s)}}else typeof o=="function"&&(l.preventDefault(),s=new FormData(r,i),of(n,{pending:!0,data:s,method:r.method,action:o},o,s))},currentTarget:r}]})}}for(ac=0;ac<Fh.length;ac++)rc=Fh[ac],Oy=rc.toLowerCase(),zy=rc[0].toUpperCase()+rc.slice(1),Oa(Oy,"on"+zy);var rc,Oy,zy,ac;Oa(Y0,"onAnimationEnd");Oa(G0,"onAnimationIteration");Oa(X0,"onAnimationStart");Oa("dblclick","onDoubleClick");Oa("focusin","onFocus");Oa("focusout","onBlur");Oa(HC,"onTransitionRun");Oa($C,"onTransitionStart");Oa(UC,"onTransitionCancel");Oa(q0,"onTransitionEnd");ml("onMouseEnter",["mouseout","mouseover"]);ml("onMouseLeave",["mouseout","mouseover"]);ml("onPointerEnter",["pointerout","pointerover"]);ml("onPointerLeave",["pointerout","pointerover"]);ui("onChange","change click focusin focusout input keydown keyup selectionchange".split(" "));ui("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));ui("onBeforeInput",["compositionend","keypress","textInput","paste"]);ui("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" "));ui("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" "));ui("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var $s="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),C6=new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat($s));function B1(e,t){t=(t&4)!==0;for(var n=0;n<e.length;n++){var a=e[n],r=a.event;a=a.listeners;e:{var o=void 0;if(t)for(var i=a.length-1;0<=i;i--){var l=a[i],s=l.instance,u=l.currentTarget;if(l=l.listener,s!==o&&r.isPropagationStopped())break e;o=l,r.currentTarget=u;try{o(r)}catch(c){Oc(c)}r.currentTarget=null,o=s}else for(i=0;i<a.length;i++){if(l=a[i],s=l.instance,u=l.currentTarget,l=l.listener,s!==o&&r.isPropagationStopped())break e;o=l,r.currentTarget=u;try{o(r)}catch(c){Oc(c)}r.currentTarget=null,o=s}}}}function le(e,t){var n=t[Cx];n===void 0&&(n=t[Cx]=new Set);var a=e+"__bubble";n.has(a)||(O1(t,e,2,!1),n.add(a))}function Nh(e,t,n){var a=0;t&&(a|=4),O1(n,e,a,t)}var oc="_reactListening"+Math.random().toString(36).slice(2);function Ob(e){if(!e[oc]){e[oc]=!0,S0.forEach(function(n){n!=="selectionchange"&&(C6.has(n)||Nh(n,!1,e),Nh(n,!0,e))});var t=e.nodeType===9?e:e.ownerDocument;t===null||t[oc]||(t[oc]=!0,Nh("selectionchange",!1,t))}}function O1(e,t,n,a){switch(nw(t)){case 2:var r=y3;break;case 8:r=v3;break;default:r=Ub}n=r.bind(null,t,n,e),r=void 0,!Xh||t!=="touchstart"&&t!=="touchmove"&&t!=="wheel"||(r=!0),a?r!==void 0?e.addEventListener(t,n,{capture:!0,passive:r}):e.addEventListener(t,n,!0):r!==void 0?e.addEventListener(t,n,{passive:r}):e.addEventListener(t,n,!1)}function Ah(e,t,n,a,r){var o=a;if((t&1)===0&&(t&2)===0&&a!==null)e:for(;;){if(a===null)return;var i=a.tag;if(i===3||i===4){var l=a.stateNode.containerInfo;if(l===r)break;if(i===4)for(i=a.return;i!==null;){var s=i.tag;if((s===3||s===4)&&i.stateNode.containerInfo===r)return;i=i.return}for(;l!==null;){if(i=Ko(l),i===null)return;if(s=i.tag,s===5||s===6||s===26||s===27){a=o=i;continue e}l=l.parentNode}}a=a.return}B0(function(){var u=o,c=Ff(n),p=[];e:{var d=V0.get(e);if(d!==void 0){var h=rd,f=e;switch(e){case"keypress":if(dc(n)===0)break e;case"keydown":case"keyup":h=hC;break;case"focusin":f="focus",h=sh;break;case"focusout":f="blur",h=sh;break;case"beforeblur":case"afterblur":h=sh;break;case"click":if(n.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":h=Lx;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":h=tC;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":h=xC;break;case Y0:case G0:case X0:h=rC;break;case q0:h=vC;break;case"scroll":case"scrollend":h=JA;break;case"wheel":h=kC;break;case"copy":case"cut":case"paste":h=iC;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":h=Hx;break;case"submit":h=mC;break;case"toggle":case"beforetoggle":h=TC}var x=(t&4)!==0,v=!x&&(e==="scroll"||e==="scrollend"),g=x?d!==null?d+"Capture":null:d;x=[];for(var m=u,b;m!==null;){var y=m;if(b=y.stateNode,y=y.tag,y!==5&&y!==26&&y!==27||b===null||g===null||(y=Rs(m,g),y!=null&&x.push(Us(m,y,b))),v)break;m=m.return}0<x.length&&(d=new h(d,f,null,n,c),p.push({event:d,listeners:x}))}}if((t&7)===0){e:{if(h=e==="mouseover"||e==="pointerover",d=e==="mouseout"||e==="pointerout",h&&n!==Gh&&(f=n.relatedTarget||n.fromElement)&&(Ko(f)||f[El]))break e;(d||h)&&(f=c.window===c?c:(h=c.ownerDocument)?h.defaultView||h.parentWindow:window,d?(h=n.relatedTarget||n.toElement,d=u,h=h?Ko(h):null,h!==null&&(v=qs(h),x=h.tag,h!==v||x!==5&&x!==27&&x!==6)&&(h=null)):(d=null,h=u),d!==h&&(x=Lx,y="onMouseLeave",g="onMouseEnter",m="mouse",(e==="pointerout"||e==="pointerover")&&(x=Hx,y="onPointerLeave",g="onPointerEnter",m="pointer"),v=d==null?f:hs(d),b=h==null?f:hs(h),f=new x(y,m+"leave",d,n,c),f.target=v,f.relatedTarget=b,y=null,Ko(c)===u&&(x=new x(g,m+"enter",h,n,c),x.target=b,x.relatedTarget=v,y=x),v=y,x=d&&h?Bh(d,h,E6):null,d!==null&&_y(p,f,d,x,!1),h!==null&&v!==null&&_y(p,v,h,x,!0)))}e:{if(d=u?hs(u):window,h=d.nodeName&&d.nodeName.toLowerCase(),h==="select"||h==="input"&&d.type==="file")var w=Ix;else if(jx(d))if(H0)w=_C;else{w=OC;var k=BC}else h=d.nodeName,!h||h.toLowerCase()!=="input"||d.type!=="checkbox"&&d.type!=="radio"?u&&Kf(u.elementType)&&(w=Ix):w=zC;if(w&&(w=w(e,u))){D0(p,w,n,c);break e}k&&k(e,d,u)}switch(k=u?hs(u):window,e){case"focusin":(jx(k)||k.contentEditable==="true")&&(Wi=k,Vh=u,xs=null);break;case"focusout":xs=Vh=Wi=null;break;case"mousedown":Kh=!0;break;case"contextmenu":case"mouseup":case"dragend":Kh=!1,qx(p,n,c);break;case"selectionchange":if(DC)break;case"keydown":case"keyup":qx(p,n,c)}var T;if(Pf)e:{switch(e){case"compositionstart":var B="onCompositionStart";break e;case"compositionend":B="onCompositionEnd";break e;case"compositionupdate":B="onCompositionUpdate";break e}B=void 0}else Pi?_0(e,n)&&(B="onCompositionEnd"):e==="keydown"&&n.keyCode===229&&(B="onCompositionStart");B&&(z0&&n.locale!=="ko"&&(Pi||B!=="onCompositionStart"?B==="onCompositionEnd"&&Pi&&(T=O0()):(Jr=c,Zf="value"in Jr?Jr.value:Jr.textContent,Pi=!0)),k=Jc(u,B),0<k.length&&(B=new Dx(B,e,null,n,c),p.push({event:B,listeners:k}),T?B.data=T:(T=L0(n),T!==null&&(B.data=T)))),(T=AC?CC(e,n):EC(e,n))&&(B=Jc(u,"onBeforeInput"),0<B.length&&(k=new Dx("onBeforeInput","beforeinput",null,n,c),p.push({event:k,listeners:B}),k.data=T)),A6(p,e,u,n,c)}B1(p,t)})}function Us(e,t,n){return{instance:e,listener:t,currentTarget:n}}function Jc(e,t){for(var n=t+"Capture",a=[];e!==null;){var r=e,o=r.stateNode;if(r=r.tag,r!==5&&r!==26&&r!==27||o===null||(r=Rs(e,n),r!=null&&a.unshift(Us(e,r,o)),r=Rs(e,t),r!=null&&a.push(Us(e,r,o))),e.tag===3)return a;e=e.return}return[]}function E6(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5&&e.tag!==27);return e||null}function _y(e,t,n,a,r){for(var o=t._reactName,i=[];n!==null&&n!==a;){var l=n,s=l.alternate,u=l.stateNode;if(l=l.tag,s!==null&&s===a)break;l!==5&&l!==26&&l!==27||u===null||(s=u,r?(u=Rs(n,o),u!=null&&i.unshift(Us(n,u,s))):r||(u=Rs(n,o),u!=null&&i.push(Us(n,u,s)))),n=n.return}i.length!==0&&e.push({event:t,listeners:i})}var M6=/\r\n?/g,R6=/\u0000|\uFFFD/g;function Ly(e){return(typeof e=="string"?e:""+e).replace(M6,`
`).replace(R6,"")}function z1(e,t){return t=Ly(t),Ly(e)===t}function Ne(e,t,n,a,r,o){switch(n){case"children":if(typeof a=="string")t==="body"||t==="textarea"&&a===""||gl(e,a);else if(typeof a=="number"||typeof a=="bigint")t!=="body"&&gl(e,""+a);else return;break;case"className":qu(e,"class",a);break;case"tabIndex":qu(e,"tabindex",a);break;case"dir":case"role":case"viewBox":case"width":case"height":qu(e,n,a);break;case"style":R0(e,a,o);return;case"data":if(t!=="object"){qu(e,"data",a);break}case"src":case"href":if(a===""&&(t!=="a"||n!=="href")){e.removeAttribute(n);break}if(a==null||typeof a=="function"||typeof a=="symbol"||typeof a=="boolean"){e.removeAttribute(n);break}a=uc(a),e.setAttribute(n,a);break;case"action":case"formAction":if(typeof a=="function"){e.setAttribute(n,"javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");break}else typeof o=="function"&&(n==="formAction"?(t!=="input"&&Ne(e,t,"name",r.name,r,null),Ne(e,t,"formEncType",r.formEncType,r,null),Ne(e,t,"formMethod",r.formMethod,r,null),Ne(e,t,"formTarget",r.formTarget,r,null)):(Ne(e,t,"encType",r.encType,r,null),Ne(e,t,"method",r.method,r,null),Ne(e,t,"target",r.target,r,null)));if(a==null||typeof a=="symbol"||typeof a=="boolean"){e.removeAttribute(n);break}a=uc(a),e.setAttribute(n,a);break;case"onClick":a!=null&&(e.onclick=Za);return;case"onScroll":a!=null&&le("scroll",e);return;case"onScrollEnd":a!=null&&le("scrollend",e);return;case"dangerouslySetInnerHTML":if(a!=null){if(typeof a!="object"||!("__html"in a))throw Error(z(61));if(n=a.__html,n!=null){if(r.children!=null)throw Error(z(60));o?.__html!==n&&(e.innerHTML=n)}}break;case"multiple":e.multiple=a&&typeof a!="function"&&typeof a!="symbol";break;case"muted":e.muted=a&&typeof a!="function"&&typeof a!="symbol";break;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"defaultValue":case"defaultChecked":case"innerHTML":case"ref":break;case"autoFocus":break;case"xlinkHref":if(a==null||typeof a=="function"||typeof a=="boolean"||typeof a=="symbol"){e.removeAttribute("xlink:href");break}n=uc(a),e.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",n);break;case"contentEditable":case"spellCheck":case"draggable":case"value":case"autoReverse":case"externalResourcesRequired":case"focusable":case"preserveAlpha":a!=null&&typeof a!="function"&&typeof a!="symbol"?e.setAttribute(n,a):e.removeAttribute(n);break;case"inert":case"allowFullScreen":case"async":case"autoPlay":case"controls":case"credentialless":case"default":case"defer":case"disabled":case"disablePictureInPicture":case"disableRemotePlayback":case"formNoValidate":case"hidden":case"loop":case"noModule":case"noValidate":case"open":case"playsInline":case"readOnly":case"required":case"reversed":case"scoped":case"seamless":case"itemScope":a&&typeof a!="function"&&typeof a!="symbol"?e.setAttribute(n,""):e.removeAttribute(n);break;case"capture":case"download":a===!0?e.setAttribute(n,""):a!==!1&&a!=null&&typeof a!="function"&&typeof a!="symbol"?e.setAttribute(n,a):e.removeAttribute(n);break;case"cols":case"rows":case"size":case"span":a!=null&&typeof a!="function"&&typeof a!="symbol"&&!isNaN(a)&&1<=a?e.setAttribute(n,a):e.removeAttribute(n);break;case"rowSpan":case"start":a==null||typeof a=="function"||typeof a=="symbol"||isNaN(a)?e.removeAttribute(n):e.setAttribute(n,a);break;case"popover":le("beforetoggle",e),le("toggle",e),sc(e,"popover",a);break;case"xlinkActuate":xr(e,"http://www.w3.org/1999/xlink","xlink:actuate",a);break;case"xlinkArcrole":xr(e,"http://www.w3.org/1999/xlink","xlink:arcrole",a);break;case"xlinkRole":xr(e,"http://www.w3.org/1999/xlink","xlink:role",a);break;case"xlinkShow":xr(e,"http://www.w3.org/1999/xlink","xlink:show",a);break;case"xlinkTitle":xr(e,"http://www.w3.org/1999/xlink","xlink:title",a);break;case"xlinkType":xr(e,"http://www.w3.org/1999/xlink","xlink:type",a);break;case"xmlBase":xr(e,"http://www.w3.org/XML/1998/namespace","xml:base",a);break;case"xmlLang":xr(e,"http://www.w3.org/XML/1998/namespace","xml:lang",a);break;case"xmlSpace":xr(e,"http://www.w3.org/XML/1998/namespace","xml:space",a);break;case"is":sc(e,"is",a);break;case"innerText":case"textContent":return;default:if(!(2<n.length)||n[0]!=="o"&&n[0]!=="O"||n[1]!=="n"&&n[1]!=="N")n=PA.get(n)||n,sc(e,n,a);else return}be=!0}function Bf(e,t,n,a,r,o){switch(n){case"style":R0(e,a,o);return;case"dangerouslySetInnerHTML":if(a!=null){if(typeof a!="object"||!("__html"in a))throw Error(z(61));if(n=a.__html,n!=null){if(r.children!=null)throw Error(z(60));o?.__html!==n&&(e.innerHTML=n)}}break;case"children":if(typeof a=="string")gl(e,a);else if(typeof a=="number"||typeof a=="bigint")gl(e,""+a);else return;break;case"onScroll":a!=null&&le("scroll",e);return;case"onScrollEnd":a!=null&&le("scrollend",e);return;case"onClick":a!=null&&(e.onclick=Za);return;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"innerHTML":case"ref":return;case"innerText":case"textContent":return;default:if(!T0.hasOwnProperty(n))e:{if(n[0]==="o"&&n[1]==="n"&&(r=n.endsWith("Capture"),o=n.slice(2,r?n.length-7:void 0),t=e[Rn]||null,t=t!=null?t[n]:null,typeof t=="function"&&e.removeEventListener(o,t,r),typeof a=="function")){typeof t!="function"&&t!==null&&(n in e?e[n]=null:e.hasAttribute(n)&&e.removeAttribute(n)),e.addEventListener(o,a,r);break e}be=!0,n in e?e[n]=a:a===!0?e.setAttribute(n,""):sc(e,n,a)}return}be=!0}function jt(e,t,n){switch(t){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"img":le("error",e),le("load",e);var a=!1,r=!1,o;for(o in n)if(n.hasOwnProperty(o)){var i=n[o];if(i!=null)switch(o){case"src":a=!0;break;case"srcSet":r=!0;break;case"children":case"dangerouslySetInnerHTML":throw Error(z(137,t));default:Ne(e,t,o,i,n,null)}}r&&Ne(e,t,"srcSet",n.srcSet,n,null),a&&Ne(e,t,"src",n.src,n,null);return;case"input":le("invalid",e);var l=o=i=r=null,s=null,u=null;for(a in n)if(n.hasOwnProperty(a)){var c=n[a];if(c!=null)switch(a){case"name":r=c;break;case"type":i=c;break;case"checked":s=c;break;case"defaultChecked":u=c;break;case"value":o=c;break;case"defaultValue":l=c;break;case"children":case"dangerouslySetInnerHTML":if(c!=null)throw Error(z(137,t));break;default:Ne(e,t,a,c,n,null)}}C0(e,o,l,s,u,i,r,!1);return;case"select":le("invalid",e),a=i=o=null;for(r in n)if(n.hasOwnProperty(r)&&(l=n[r],l!=null))switch(r){case"value":o=l;break;case"defaultValue":i=l;break;case"multiple":a=l;default:Ne(e,t,r,l,n,null)}t=o,n=i,e.multiple=!!a,t!=null?il(e,!!a,t,!1):n!=null&&il(e,!!a,n,!0);return;case"textarea":le("invalid",e),o=r=a=null;for(i in n)if(n.hasOwnProperty(i)&&(l=n[i],l!=null))switch(i){case"value":a=l;break;case"defaultValue":r=l;break;case"children":o=l;break;case"dangerouslySetInnerHTML":if(l!=null)throw Error(z(91));break;default:Ne(e,t,i,l,n,null)}M0(e,a,r,o);return;case"option":for(s in n)n.hasOwnProperty(s)&&(a=n[s],a!=null)&&(s==="selected"?e.selected=a&&typeof a!="function"&&typeof a!="symbol":Ne(e,t,s,a,n,null));return;case"dialog":le("beforetoggle",e),le("toggle",e),le("cancel",e),le("close",e);break;case"iframe":case"object":le("load",e);break;case"video":case"audio":for(a=0;a<$s.length;a++)le($s[a],e);break;case"image":le("error",e),le("load",e);break;case"details":le("toggle",e);break;case"embed":case"source":case"link":le("error",e),le("load",e);case"area":case"base":case"br":case"col":case"hr":case"keygen":case"meta":case"param":case"track":case"wbr":case"menuitem":for(u in n)if(n.hasOwnProperty(u)&&(a=n[u],a!=null))switch(u){case"children":case"dangerouslySetInnerHTML":throw Error(z(137,t));default:Ne(e,t,u,a,n,null)}return;default:if(Kf(t)){for(c in n)n.hasOwnProperty(c)&&(a=n[c],a!==void 0&&Bf(e,t,c,a,n,void 0));return}}for(l in n)n.hasOwnProperty(l)&&(a=n[l],a!=null&&Ne(e,t,l,a,n,null))}var B6={};function O6(e,t,n,a){switch(t){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"input":var r=null,o=null,i=null,l=null,s=null,u=null,c=null;for(h in n){var p=n[h];if(n.hasOwnProperty(h)&&p!=null)switch(h){case"checked":break;case"value":break;case"defaultValue":s=p;default:a.hasOwnProperty(h)||Ne(e,t,h,null,a,p)}}for(var d in a){var h=a[d];if(p=n[d],a.hasOwnProperty(d)&&(h!=null||p!=null))switch(d){case"type":h!==p&&(be=!0),o=h;break;case"name":h!==p&&(be=!0),r=h;break;case"checked":h!==p&&(be=!0),u=h;break;case"defaultChecked":h!==p&&(be=!0),c=h;break;case"value":h!==p&&(be=!0),i=h;break;case"defaultValue":h!==p&&(be=!0),l=h;break;case"children":case"dangerouslySetInnerHTML":if(h!=null)throw Error(z(137,t));break;default:h!==p&&Ne(e,t,d,h,a,p)}}Yh(e,i,l,s,u,c,o,r);return;case"select":h=i=l=d=null;for(o in n)if(s=n[o],n.hasOwnProperty(o)&&s!=null)switch(o){case"value":break;case"multiple":h=s;default:a.hasOwnProperty(o)||Ne(e,t,o,null,a,s)}for(r in a)if(o=a[r],s=n[r],a.hasOwnProperty(r)&&(o!=null||s!=null))switch(r){case"value":o!==s&&(be=!0),d=o;break;case"defaultValue":o!==s&&(be=!0),l=o;break;case"multiple":o!==s&&(be=!0),i=o;default:o!==s&&Ne(e,t,r,o,a,s)}t=l,n=i,a=h,d!=null?il(e,!!n,d,!1):!!a!=!!n&&(t!=null?il(e,!!n,t,!0):il(e,!!n,n?[]:"",!1));return;case"textarea":h=d=null;for(l in n)if(r=n[l],n.hasOwnProperty(l)&&r!=null&&!a.hasOwnProperty(l))switch(l){case"value":break;case"children":break;default:Ne(e,t,l,null,a,r)}for(i in a)if(r=a[i],o=n[i],a.hasOwnProperty(i)&&(r!=null||o!=null))switch(i){case"value":r!==o&&(be=!0),d=r;break;case"defaultValue":r!==o&&(be=!0),h=r;break;case"children":break;case"dangerouslySetInnerHTML":if(r!=null)throw Error(z(91));break;default:r!==o&&Ne(e,t,i,r,a,o)}E0(e,d,h);return;case"option":for(var f in n)d=n[f],n.hasOwnProperty(f)&&d!=null&&!a.hasOwnProperty(f)&&(f==="selected"?e.selected=!1:Ne(e,t,f,null,a,d));for(s in a)d=a[s],h=n[s],a.hasOwnProperty(s)&&d!==h&&(d!=null||h!=null)&&(s==="selected"?(d!==h&&(be=!0),e.selected=d&&typeof d!="function"&&typeof d!="symbol"):Ne(e,t,s,d,a,h));return;case"img":case"link":case"area":case"base":case"br":case"col":case"embed":case"hr":case"keygen":case"meta":case"param":case"source":case"track":case"wbr":case"menuitem":for(var x in n)d=n[x],n.hasOwnProperty(x)&&d!=null&&!a.hasOwnProperty(x)&&Ne(e,t,x,null,a,d);for(u in a)if(d=a[u],h=n[u],a.hasOwnProperty(u)&&d!==h&&(d!=null||h!=null))switch(u){case"children":case"dangerouslySetInnerHTML":if(d!=null)throw Error(z(137,t));break;default:Ne(e,t,u,d,a,h)}return;default:if(Kf(t)){for(var v in n)d=n[v],n.hasOwnProperty(v)&&d!==void 0&&!a.hasOwnProperty(v)&&Bf(e,t,v,void 0,a,d);for(c in a)d=a[c],h=n[c],!a.hasOwnProperty(c)||d===h||d===void 0&&h===void 0||Bf(e,t,c,d,a,h);return}}for(var g in n)d=n[g],n.hasOwnProperty(g)&&d!=null&&!a.hasOwnProperty(g)&&Ne(e,t,g,null,a,d);for(p in a)d=a[p],h=n[p],!a.hasOwnProperty(p)||d===h||d==null&&h==null||Ne(e,t,p,d,a,h)}function Dy(e){switch(e){case"css":case"script":case"font":case"img":case"image":case"input":case"link":return!0;default:return!1}}function z6(){if(typeof performance.getEntriesByType=="function"){for(var e=0,t=0,n=performance.getEntriesByType("resource"),a=0;a<n.length;a++){var r=n[a],o=r.transferSize,i=r.initiatorType,l=r.duration;if(o&&l&&Dy(i)){for(i=0,l=r.responseEnd,a+=1;a<n.length;a++){var s=n[a],u=s.startTime;if(u>l)break;var c=s.transferSize,p=s.initiatorType;c&&Dy(p)&&(s=s.responseEnd,i+=c*(s<l?1:(l-u)/(s-u)))}if(--a,t+=8*(o+i)/(r.duration/1e3),e++,10<e)break}}if(0<e)return t/e/1e6}return navigator.connection&&(e=navigator.connection.downlink,typeof e=="number")?e:5}var Of=null,zf=null;function js(e){return e.nodeType===9?e:e.ownerDocument}function Hy(e){switch(e){case"http://www.w3.org/2000/svg":return 1;case"http://www.w3.org/1998/Math/MathML":return 2;default:return 0}}function _1(e,t){if(e===0)switch(t){case"svg":return 1;case"math":return 2;default:return 0}return e===1&&t==="foreignObject"?0:e}function L1(e,t,n,a){return n=js(n).createElement(e),n[Dt]=a,n[Rn]=t,jt(n,e,t),Nt(n),n}function _f(e,t){return e==="textarea"||e==="noscript"||typeof t.children=="string"||typeof t.children=="number"||typeof t.children=="bigint"||typeof t.dangerouslySetInnerHTML=="object"&&t.dangerouslySetInnerHTML!==null&&t.dangerouslySetInnerHTML.__html!=null}var Ch=null;function _6(){var e=window.event;return e&&e.type==="popstate"?e===Ch?!1:(Ch=e,!0):(Ch=null,!1)}var zb=typeof setTimeout=="function"?setTimeout:void 0,L6=typeof clearTimeout=="function"?clearTimeout:void 0,$y=typeof Promise=="function"?Promise:void 0,Uy=typeof requestAnimationFrame=="function"?requestAnimationFrame:zb,D6=typeof queueMicrotask=="function"?queueMicrotask:typeof $y<"u"?function(e){return $y.resolve(null).then(e).catch(H6)}:zb;function H6(e){setTimeout(function(){throw e})}function wo(e){return e==="head"}function jy(e,t){var n=t,a=0;do{var r=n.nextSibling;if(e.removeChild(n),r&&r.nodeType===8)if(n=r.data,n==="/$"||n==="/&"){if(a===0){e.removeChild(r),Cl(t);return}a--}else if(n==="$"||n==="$?"||n==="$~"||n==="$!"||n==="&")a++;else if(n==="html")Mh(e.ownerDocument.documentElement);else if(n==="head"){n=e.ownerDocument.head,Mh(n);for(var o=n.firstChild;o;){var i=o.nextSibling,l=o.nodeName;o[Zs]||l==="SCRIPT"||l==="STYLE"||l==="LINK"&&o.rel.toLowerCase()==="stylesheet"||n.removeChild(o),o=i}}else n==="body"&&Mh(e.ownerDocument.body);n=r}while(n);Cl(t)}function Iy(e,t){var n=e;e=0;do{var a=n.nextSibling;if(n.nodeType===1?t?(n._stashedDisplay=n.style.display,n.style.display="none"):(n.style.display=n._stashedDisplay||"",n.getAttribute("style")===""&&n.removeAttribute("style")):n.nodeType===3&&(t?(n._stashedText=n.nodeValue,n.nodeValue=""):n.nodeValue=n._stashedText||""),a&&a.nodeType===8)if(n=a.data,n==="/$"){if(e===0)break;e--}else n!=="$"&&n!=="$?"&&n!=="$~"&&n!=="$!"||e++;n=a}while(n)}function D1(e,t,n){if(t=CSS.escape(t)!==t?"r-"+btoa(t).replace(/=/g,""):t,e.style.viewTransitionName=t,n!=null&&(e.style.viewTransitionClass=n),n=getComputedStyle(e),n.display==="inline"){if(t=e.getClientRects(),t.length===1)var a=1;else for(var r=a=0;r<t.length;r++){var o=t[r];0<o.width&&0<o.height&&a++}a===1&&(e=e.style,e.display=t.length===1?"inline-block":"block",e.marginTop="-"+n.paddingTop,e.marginBottom="-"+n.paddingBottom)}}function H1(e,t){e=e.style,t=t.style;var n=t!=null?t.hasOwnProperty("viewTransitionName")?t.viewTransitionName:t.hasOwnProperty("view-transition-name")?t["view-transition-name"]:null:null;e.viewTransitionName=n==null||typeof n=="boolean"?"":(""+n).trim(),n=t!=null?t.hasOwnProperty("viewTransitionClass")?t.viewTransitionClass:t.hasOwnProperty("view-transition-class")?t["view-transition-class"]:null:null,e.viewTransitionClass=n==null||typeof n=="boolean"?"":(""+n).trim(),e.display==="inline-block"&&(t==null?e.display=e.margin="":(n=t.display,e.display=n==null||typeof n=="boolean"?"":n,n=t.margin,n!=null?e.margin=n:(n=t.hasOwnProperty("marginTop")?t.marginTop:t["margin-top"],e.marginTop=n==null||typeof n=="boolean"?"":n,t=t.hasOwnProperty("marginBottom")?t.marginBottom:t["margin-bottom"],e.marginBottom=t==null||typeof t=="boolean"?"":t)))}function $1(e,t,n){return n=n.ownerDocument.defaultView,{rect:e,abs:t.position==="absolute"||t.position==="fixed",clip:t.clipPath!=="none"||t.overflow!=="visible"||t.filter!=="none"||t.mask!=="none"||t.mask!=="none"||t.borderRadius!=="0px",view:0<=e.bottom&&0<=e.right&&e.top<=n.innerHeight&&e.left<=n.innerWidth}}function Lf(e){var t=e.getBoundingClientRect(),n=getComputedStyle(e);return $1(t,n,e)}function $6(e){var t=e.getBoundingClientRect();t=new DOMRect(t.x+2e4,t.y+2e4,t.width,t.height);var n=getComputedStyle(e);return $1(t,n,e)}function U6(e){return e.documentElement.clientHeight}function j6(e){this.addEventListener("load",e),this.addEventListener("error",e)}function I6(e,t,n,a,r,o,i,l,s){var u=t.nodeType===9?t:t.ownerDocument;try{var c=u.startViewTransition({update:function(){var d=u.defaultView,h=d.navigation&&d.navigation.transition,f=u.fonts.status;a();var x=[];if(f==="loaded"&&(U6(u),u.fonts.status==="loading"&&x.push(u.fonts.ready)),f=x.length,e!==null)for(var v=e.suspenseyImages,g=0,m=0;m<v.length;m++){var b=v[m];if(!b.complete){var y=b.getBoundingClientRect();if(0<y.bottom&&0<y.right&&y.top<d.innerHeight&&y.left<d.innerWidth){if(g+=Q1(b),g>Tc){x.length=f;break}b=new Promise(j6.bind(b)),x.push(b)}}}if(0<x.length)return d=Promise.race([Promise.all(x),new Promise(function(w){return setTimeout(w,500)})]).then(r,r),(h?Promise.allSettled([h.finished,d]):d).then(o,o);if(r(),h)return h.finished.then(o,o);o()},types:n});u.__reactViewTransition=c;var p=[];return c.ready.then(function(){for(var d=u.documentElement.getAnimations({subtree:!0}),h=0;h<d.length;h++){var f=d[h],x=f.effect,v=x.pseudoElement;if(v!=null&&v.startsWith("::view-transition")){p.push(f),f=x.getKeyframes();for(var g=v=void 0,m=!0,b=0;b<f.length;b++){var y=f[b],w=y.width;if(v===void 0)v=w;else if(v!==w){m=!1;break}if(w=y.height,g===void 0)g=w;else if(g!==w){m=!1;break}delete y.width,delete y.height,y.transform==="none"&&delete y.transform}m&&v!==void 0&&g!==void 0&&(x.setKeyframes(f),m=getComputedStyle(x.target,x.pseudoElement),m.width!==v||m.height!==g)&&(m=f[0],m.width=v,m.height=g,m=f[f.length-1],m.width=v,m.height=g,x.setKeyframes(f))}}i()},function(d){u.__reactViewTransition===c&&(u.__reactViewTransition=null);try{typeof d=="object"&&d!==null&&d.name==="InvalidStateError"&&(d.message==="View transition was skipped because document visibility state is hidden."||d.message==="Skipping view transition because document visibility state has become hidden."||d.message==="Skipping view transition because viewport size changed."||d.message==="Transition was aborted because of invalid state")&&(d=null),d!==null&&s(d)}finally{a(),r(),i()}}),c.finished.finally(function(){for(var d=0;d<p.length;d++)p[d].cancel();u.__reactViewTransition===c&&(u.__reactViewTransition=null),l()}),c}catch{return a(),r(),i(),null}}function Fo(e,t){this._scope=document.documentElement,this._selector="::view-transition-"+e+"("+t+")"}Fo.prototype.animate=function(e,t){return t=typeof t=="number"?{duration:t}:Oe({},t),t.pseudoElement=this._selector,this._scope.animate(e,t)};Fo.prototype.getAnimations=function(){for(var e=this._scope,t=this._selector,n=e.getAnimations({subtree:!0}),a=[],r=0;r<n.length;r++){var o=n[r].effect;o!==null&&o.target===e&&o.pseudoElement===t&&a.push(n[r])}return a};Fo.prototype.getComputedStyle=function(){return getComputedStyle(this._scope,this._selector)};function U1(e){return{name:e,group:new Fo("group",e),imagePair:new Fo("image-pair",e),old:new Fo("old",e),new:new Fo("new",e)}}function Kn(e){this._fragmentFiber=e,this._observers=this._eventListeners=null}Kn.prototype.addEventListener=function(e,t,n){var a=null,r=null;if(!(n!=null&&typeof n!="boolean"&&(a=n.signal||null,a!==null&&a.aborted))){this._eventListeners===null&&(this._eventListeners=[]);var o=this._eventListeners;if(j1(o,e,t,n)===-1){var i=this,l=t;n!=null&&typeof n!="boolean"&&n.once===!0&&(l=function(s){i.removeEventListener(e,t,n),typeof t=="function"?t.call(this,s):t.handleEvent(s)}),a!==null&&(r=i.removeEventListener.bind(i,e,t,n),a.addEventListener("abort",r,{once:!0}),r=a.removeEventListener.bind(a,"abort",r)),a=Sl(n),o.push({type:e,listener:t,optionsOrUseCapture:n,attachedListener:l,cleanup:r}),Mn(this._fragmentFiber.child,!1,Y6,e,l,a)}this._eventListeners=o}};function Y6(e,t,n,a){return gt(e).addEventListener(t,n,a),!1}Kn.prototype.removeEventListener=function(e,t,n){var a=this._eventListeners;if(a!==null&&(t=j1(a,e,t,n),t!==-1)){var r=a[t];n=r.attachedListener;var o=r.cleanup;r=Sl(r.optionsOrUseCapture),Mn(this._fragmentFiber.child,!1,G6,e,n,r),a.splice(t,1),o!==null&&o()}};function G6(e,t,n,a){return gt(e).removeEventListener(t,n,a),!1}function Sl(e){return e!=null&&typeof e!="boolean"&&(e.once===!0||e.signal instanceof AbortSignal)?{capture:e.capture,passive:e.passive}:e}function Yy(e){return e==null?"c=0":typeof e=="boolean"?"c="+(e?"1":"0"):"c="+(e.capture?"1":"0")}function j1(e,t,n,a){if(e.length===0)return-1;a=Yy(a);for(var r=0;r<e.length;r++){var o=e[r];if(o.type===t&&o.listener===n&&Yy(o.optionsOrUseCapture)===a)return r}return-1}Kn.prototype.dispatchEvent=function(e){var t=si(this._fragmentFiber);if(t===null)return!0;t=gt(t);var n=this._eventListeners;if(n!==null&&0<n.length||!e.bubbles){var a=t.nodeType===9?t.createComment(""):document.createTextNode("");if(n)for(var r=0;r<n.length;r++){var o=n[r];a.addEventListener(o.type,o.attachedListener,Sl(o.optionsOrUseCapture))}if(t.appendChild(a),e=a.dispatchEvent(e),n)for(r=0;r<n.length;r++)o=n[r],a.removeEventListener(o.type,o.attachedListener,Sl(o.optionsOrUseCapture));return t.removeChild(a),e}return t.dispatchEvent(e)};Kn.prototype.focus=function(e){Mn(this._fragmentFiber.child,!0,I1,e,void 0,void 0)};function I1(e,t){return e.tag===6?!1:(e=gt(e),t3(e,t))}Kn.prototype.focusLast=function(e){var t=[];Mn(this._fragmentFiber.child,!0,_b,t,void 0,void 0);for(var n=t.length-1;0<=n&&!I1(t[n],e);n--);};function _b(e,t){return t.push(e),!1}Kn.prototype.blur=function(){var e=si(this._fragmentFiber);e!==null&&(e=gt(e),e=js(e).activeElement,e!==null&&Mn(this._fragmentFiber.child,!1,X6,e,void 0,void 0))};function X6(e,t){return e.tag===6?!1:(e=gt(e),e===t||e.contains(t)?(t.blur(),!0):!1)}Kn.prototype.observeUsing=function(e){this._observers===null&&(this._observers=new Set),this._observers.add(e),Mn(this._fragmentFiber.child,!1,q6,e,void 0,void 0)};function q6(e,t){return e.tag===6||(e=gt(e),t.observe(e)),!1}Kn.prototype.unobserveUsing=function(e){var t=this._observers;if(t!==null&&t.has(e)){t.delete(e),Mn(this._fragmentFiber.child,!1,V6,e,void 0,void 0);for(var n=t=0;n<Ra.length;n++){var a=Ra[n];a.fragmentInstance===this&&a.observer===e?e.unobserve(a.instance):Ra[t++]=a}Ra.length=t}};function V6(e,t){return e.tag===6||(e=gt(e),t.unobserve(e)),!1}var Ra=[],Eh=!1;function K6(e,t,n){Ra.push({fragmentInstance:e,observer:t,instance:n}),Eh||(Eh=!0,n3(function(){Eh=!1;var a=Ra;Ra=[];for(var r=0;r<a.length;r++){var o=a[r];o.observer.unobserve(o.instance)}}))}Kn.prototype.getClientRects=function(){var e=[];return Mn(this._fragmentFiber.child,!1,F6,e,void 0,void 0),e};function F6(e,t){if(e.tag===6){e=e.stateNode;var n=e.ownerDocument.createRange();n.selectNodeContents(e),t.push.apply(t,n.getClientRects())}else e=gt(e),t.push.apply(t,e.getClientRects());return!1}Kn.prototype.getRootNode=function(e){var t=si(this._fragmentFiber);return t===null?this:gt(t).getRootNode(e)};Kn.prototype.compareDocumentPosition=function(e){var t=si(this._fragmentFiber);if(t===null)return Node.DOCUMENT_POSITION_DISCONNECTED;var n=[];Mn(this._fragmentFiber.child,!1,_b,n,void 0,void 0);var a=gt(t);if(n.length===0){if(n=a,wx(this._fragmentFiber)){e:{for(t=this._fragmentFiber.return;t!==null;){if(t.tag===4){t=t.stateNode.containerInfo;break e}if(t.tag===3||t.tag===5||t.tag===27)break;t=t.return}t=null}t!=null&&(n=t)}t=this._fragmentFiber;var r=a=n.compareDocumentPosition(e);return n===e?r=Node.DOCUMENT_POSITION_CONTAINS:a&Node.DOCUMENT_POSITION_CONTAINED_BY&&(n=u0(t)[1],n===null?r=Node.DOCUMENT_POSITION_PRECEDING:(e=gt(n).compareDocumentPosition(e),r=e===0||e&Node.DOCUMENT_POSITION_FOLLOWING?Node.DOCUMENT_POSITION_FOLLOWING:Node.DOCUMENT_POSITION_PRECEDING)),r|=Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC}t=gt(n[0]),r=gt(n[n.length-1]);var o=wx(this._fragmentFiber)?t.parentElement:a;if(o==null)return Node.DOCUMENT_POSITION_DISCONNECTED;a=o.compareDocumentPosition(t)&Node.DOCUMENT_POSITION_CONTAINED_BY,o=o.compareDocumentPosition(r)&Node.DOCUMENT_POSITION_CONTAINED_BY;var i=t.compareDocumentPosition(e),l=r.compareDocumentPosition(e),s=i&Node.DOCUMENT_POSITION_CONTAINED_BY||l&Node.DOCUMENT_POSITION_CONTAINED_BY;return l=a&&o&&i&Node.DOCUMENT_POSITION_FOLLOWING&&l&Node.DOCUMENT_POSITION_PRECEDING,t=a&&t===e||o&&r===e||s||l?Node.DOCUMENT_POSITION_CONTAINED_BY:!a&&t===e||!o&&r===e?Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC:i,t&Node.DOCUMENT_POSITION_DISCONNECTED||t&Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC||Z6(t,this._fragmentFiber,n[0],n[n.length-1],e)?t:Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC};function Z6(e,t,n,a,r){var o=Ko(r);if(e&Node.DOCUMENT_POSITION_CONTAINED_BY){if(n=!!o)e:{for(;o!==null;){if(o.tag===7&&(o===t||o.alternate===t)){n=!0;break e}o=o.return}n=!1}return n}if(e&Node.DOCUMENT_POSITION_CONTAINS){if(o===null)return o=r.ownerDocument,r===o||r===o.documentElement||r===o.body;e:{for(o=t,t=si(t);o!==null;){if(!(o.tag!==5&&o.tag!==3&&o.tag!==27||o!==t&&o.alternate!==t)){o=!0;break e}o=o.return}o=!1}return o}return e&Node.DOCUMENT_POSITION_PRECEDING?((t=!!o)&&!(t=o===n)&&(t=Bh(n,o,kx),t===null?t=!1:(Mn(t,!0,NA,o,n),o=Ki,Ki=null,t=o!==null)),t):e&Node.DOCUMENT_POSITION_FOLLOWING?((t=!!o)&&!(t=o===a)&&(t=Bh(a,o,kx),t===null?t=!1:(Mn(t,!0,AA,o,a),o=Ki,Rh=Ki=null,t=o!==null)),t):!1}function Gy(e,t){var n=e.ownerDocument.createRange();n.selectNodeContents(e),e=n.getBoundingClientRect(),window.scrollTo(window.scrollX+e.left,t?window.scrollY+e.top:window.scrollY+e.bottom-window.innerHeight)}Kn.prototype.scrollIntoView=function(e){if(typeof e=="object")throw Error(z(566));var t=[];Mn(this._fragmentFiber.child,!1,_b,t,void 0,void 0);var n=e!==!1;if(t.length===0){var a=u0(this._fragmentFiber);if(a=n?a[1]||a[0]||si(this._fragmentFiber):a[0]||a[1],a===null)return;if(a.tag===6){e=gt(a),Gy(e,n);return}if(a=gt(a),a.nodeType!==9){if(a.nodeType===11){n="host"in a?a.host:null,n!==null&&n.scrollIntoView(e);return}a.scrollIntoView(e)}}for(a=n?t.length-1:0;a!==(n?-1:t.length);){var r=t[a];r.tag===6?(r=gt(r),Gy(r,n)):gt(r).scrollIntoView(e),a+=n?-1:1}};function Q6(e,t){return e=gt(e),Y1(e,t),!1}function Y1(e,t){e.reactFragments==null&&(e.reactFragments=new Set),e.reactFragments.add(t)}function G1(e,t){var n=t._eventListeners;if(n!==null)for(var a=0;a<n.length;a++){var r=n[a];e.addEventListener(r.type,r.attachedListener,Sl(r.optionsOrUseCapture))}e.nodeType!==3&&(n=t._observers,n!==null&&n.forEach(function(o){for(var i=0,l=0;l<Ra.length;l++){var s=Ra[l];(s.fragmentInstance!==t||s.observer!==o||s.instance!==e)&&(Ra[i++]=s)}Ra.length=i,o.observe(e)}),Y1(e,t))}function P6(e,t){var n=t._eventListeners;if(n!==null)for(var a=0;a<n.length;a++){var r=n[a];e.removeEventListener(r.type,r.attachedListener,Sl(r.optionsOrUseCapture))}e.nodeType!==3&&(n=t._observers,n!==null&&n.forEach(function(o){typeof o.rootMargin=="string"?K6(t,o,e):o.unobserve(e)}),e.reactFragments!=null&&e.reactFragments.delete(t))}function Df(e){var t=e.firstChild;for(t&&t.nodeType===10&&(t=t.nextSibling);t;){var n=t;switch(t=t.nextSibling,n.nodeName){case"HTML":case"HEAD":case"BODY":Df(n),ad(n);continue;case"SCRIPT":case"STYLE":continue;case"LINK":if(n.rel.toLowerCase()==="stylesheet")continue}e.removeChild(n)}}function W6(e,t,n,a){for(;e.nodeType===1;){var r=n;if(e.nodeName.toLowerCase()!==t.toLowerCase()){if(!a&&(e.nodeName!=="INPUT"||e.type!=="hidden"))break}else if(a){if(!e[Zs])switch(t){case"meta":if(!e.hasAttribute("itemprop"))break;return e;case"link":if(o=e.getAttribute("rel"),o==="stylesheet"&&e.hasAttribute("data-precedence"))break;if(o!==r.rel||e.getAttribute("href")!==(r.href==null||r.href===""?null:r.href)||e.getAttribute("crossorigin")!==(r.crossOrigin==null?null:r.crossOrigin)||e.getAttribute("title")!==(r.title==null?null:r.title))break;return e;case"style":if(e.hasAttribute("data-precedence"))break;return e;case"script":if(o=e.getAttribute("src"),(o!==(r.src==null?null:r.src)||e.getAttribute("type")!==(r.type==null?null:r.type)||e.getAttribute("crossorigin")!==(r.crossOrigin==null?null:r.crossOrigin))&&o&&e.hasAttribute("async")&&!e.hasAttribute("itemprop"))break;return e;default:return e}}else if(t==="input"&&e.type==="hidden"){var o=r.name==null?null:""+r.name;if(r.type==="hidden"&&e.getAttribute("name")===o)return e}else return e;if(e=ia(e.nextSibling),e===null)break}return null}function J6(e,t,n){if(t==="")return null;for(;e.nodeType!==3;)if((e.nodeType!==1||e.nodeName!=="INPUT"||e.type!=="hidden")&&!n||(e=ia(e.nextSibling),e===null))return null;return e}function X1(e,t){for(;e.nodeType!==8;)if((e.nodeType!==1||e.nodeName!=="INPUT"||e.type!=="hidden")&&!t||(e=ia(e.nextSibling),e===null))return null;return e}function Hf(e){return e.data==="$?"||e.data==="$~"}function Lb(e){return e.data==="$!"||e.data==="$?"&&e.ownerDocument.readyState!=="loading"}function e3(e,t){var n=e.ownerDocument;if(e.data==="$~")e._reactRetry=t;else if(e.data!=="$?"||n.readyState!=="loading")t();else{var a=function(){t(),n.removeEventListener("DOMContentLoaded",a)};n.addEventListener("DOMContentLoaded",a),e._reactRetry=a}}function ia(e){for(;e!=null;e=e.nextSibling){var t=e.nodeType;if(t===1||t===3)break;if(t===8){if(t=e.data,t==="$"||t==="$!"||t==="$?"||t==="$~"||t==="&"||t==="F!"||t==="F")break;if(t==="/$"||t==="/&")return null}}return e}var $f=null;function Xy(e){e=e.nextSibling;for(var t=0;e;){if(e.nodeType===8){var n=e.data;if(n==="/$"||n==="/&"){if(t===0)return ia(e.nextSibling);t--}else n!=="$"&&n!=="$!"&&n!=="$?"&&n!=="$~"&&n!=="&"||t++}e=e.nextSibling}return null}function qy(e){e=e.previousSibling;for(var t=0;e;){if(e.nodeType===8){var n=e.data;if(n==="$"||n==="$!"||n==="$?"||n==="$~"||n==="&"){if(t===0)return e;t--}else n!=="/$"&&n!=="/&"||t++}e=e.previousSibling}return null}function t3(e,t){function n(){a=!0}if(e.ownerDocument.activeElement===e)return!0;var a=!1;try{e.ownerDocument.addEventListener("focus",n,!0),(e.focus||HTMLElement.prototype.focus).call(e,t)}finally{e.ownerDocument.removeEventListener("focus",n,!0)}return a}function n3(e){Uy(function(){Uy(function(t){return e(t)})})}function q1(e,t,n){switch(t=js(n),e){case"html":if(e=t.documentElement,!e)throw Error(z(452));return e;case"head":if(e=t.head,!e)throw Error(z(453));return e;case"body":if(e=t.body,!e)throw Error(z(454));return e;default:throw Error(z(451))}}function V1(e,t,n){for(var a in n){var r=n[a];n.hasOwnProperty(a)&&r!=null&&Ne(e,t,a,null,B6,r)}n.dangerouslySetInnerHTML!=null&&(e.textContent=""),e.onclick===Za&&(e.onclick=null),ad(e)}function Mh(e){for(var t=e.attributes;t.length;)e.removeAttributeNode(t[0]);ad(e)}var la=new Map,Vy=new Set;function Is(e){if(typeof e.getRootNode=="function"){var t=e.getRootNode();if(t.nodeType===9||t.nodeType===11)return t}return e.nodeType===9?e:e.ownerDocument}var Or=ve.d;ve.d={f:a3,r:r3,D:o3,C:i3,L:l3,m:s3,X:c3,S:u3,M:d3};function a3(){var e=Or.f(),t=gd();return e||t}function r3(e){var t=Ml(e);t!==null&&t.tag===5&&t.type==="form"?Rv(t):Or.r(e)}var zl=typeof document>"u"?null:document;function K1(e,t,n){var a=zl;if(a&&typeof t=="string"&&t){var r=aa(t);r='link[rel="'+e+'"][href="'+r+'"]',typeof n=="string"&&(r+='[crossorigin="'+n+'"]'),Vy.has(r)||(Vy.add(r),e={rel:e,crossOrigin:n,href:t},a.querySelector(r)===null&&(t=a.createElement("link"),jt(t,"link",e),Nt(t),a.head.appendChild(t)))}}function o3(e){Or.D(e),K1("dns-prefetch",e,null)}function i3(e,t){Or.C(e,t),K1("preconnect",e,t)}function l3(e,t,n){Or.L(e,t,n);var a=zl;if(a&&e&&t){var r='link[rel="preload"][as="'+aa(t)+'"]';t==="image"&&n&&n.imageSrcSet?(r+='[imagesrcset="'+aa(n.imageSrcSet)+'"]',typeof n.imageSizes=="string"&&(r+='[imagesizes="'+aa(n.imageSizes)+'"]')):r+='[href="'+aa(e)+'"]';var o=r;switch(t){case"style":o=Tl(e);break;case"script":o=_l(e)}if(!(la.has(o)||(e=Oe({rel:"preload",href:t==="image"&&n&&n.imageSrcSet?void 0:e,as:t},n),la.set(o,e),a.querySelector(r)!==null||t==="style"&&a.querySelector(tu(o))||t==="script"&&a.querySelector(nu(o))))){var i=a.createElement("link");jt(i,"link",e),t==="style"&&(i[Bc]=!0,i.onload=i.onerror=function(){k0(i)}),Nt(i),a.head.appendChild(i)}}}function s3(e,t){Or.m(e,t);var n=zl;if(n&&e){var a=t&&typeof t.as=="string"?t.as:"script",r='link[rel="modulepreload"][as="'+aa(a)+'"][href="'+aa(e)+'"]',o=r;switch(a){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":o=_l(e)}if(!la.has(o)&&(e=Oe({rel:"modulepreload",href:e},t),la.set(o,e),n.querySelector(r)===null)){switch(a){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":if(n.querySelector(nu(o)))return}a=n.createElement("link"),jt(a,"link",e),Nt(a),n.head.appendChild(a)}}}function u3(e,t,n){Or.S(e,t,n);var a=zl;if(a&&e){var r=ol(a).hoistableStyles,o=Tl(e);t=t||"default";var i=r.get(o);if(!i){var l={loading:0,preload:null};if(i=a.querySelector(tu(o)))l.loading=5;else{e=Oe({rel:"stylesheet",href:e,"data-precedence":t},n),(n=la.get(o))&&Db(e,n);var s=i=a.createElement("link");Nt(s),jt(s,"link",e),s._p=new Promise(function(u,c){s.onload=u,s.onerror=c}),s.addEventListener("load",function(){l.loading|=1}),s.addEventListener("error",function(){l.loading|=2}),l.loading|=4,kc(i,t,a)}i={type:"stylesheet",instance:i,count:1,state:l},r.set(o,i)}}}function c3(e,t){Or.X(e,t);var n=zl;if(n&&e){var a=ol(n).hoistableScripts,r=_l(e),o=a.get(r);o||(o=n.querySelector(nu(r)),o||(e=Oe({src:e,async:!0},t),(t=la.get(r))&&Hb(e,t),o=n.createElement("script"),Nt(o),jt(o,"link",e),n.head.appendChild(o)),o={type:"script",instance:o,count:1,state:null},a.set(r,o))}}function d3(e,t){Or.M(e,t);var n=zl;if(n&&e){var a=ol(n).hoistableScripts,r=_l(e),o=a.get(r);o||(o=n.querySelector(nu(r)),o||(e=Oe({src:e,async:!0,type:"module"},t),(t=la.get(r))&&Hb(e,t),o=n.createElement("script"),Nt(o),jt(o,"link",e),n.head.appendChild(o)),o={type:"script",instance:o,count:1,state:null},a.set(r,o))}}function Ky(e,t,n,a){var r=(r=ro.current)?Is(r):null;if(!r)throw Error(z(446));switch(e){case"meta":case"title":return null;case"style":return typeof n.precedence=="string"&&typeof n.href=="string"?(n=Tl(n.href),t=ol(r).hoistableStyles,a=t.get(n),a||(a={type:"style",instance:null,count:0,state:null},t.set(n,a)),a):{type:"void",instance:null,count:0,state:null};case"link":if(n.rel==="stylesheet"&&typeof n.href=="string"&&typeof n.precedence=="string"){e=Tl(n.href);var o=ol(r).hoistableStyles,i=o.get(e);if(i||(r=r.ownerDocument||r,i={type:"stylesheet",instance:null,count:0,state:{loading:0,preload:null}},o.set(e,i),(o=r.querySelector(tu(e)))?o._p||(i.instance=o,i.state.loading=5):(o=la.get(e),o||(o={rel:"preload",as:"style",href:n.href,crossOrigin:n.crossOrigin,integrity:n.integrity,media:n.media,hrefLang:n.hrefLang,referrerPolicy:n.referrerPolicy},la.set(e,o)),p3(r,e,o,i.state))),t&&a===null)throw Error(z(528,""));return i}if(t&&a!==null)throw Error(z(529,""));return null;case"script":return t=n.async,n=n.src,typeof n=="string"&&t&&typeof t!="function"&&typeof t!="symbol"?(n=_l(n),t=ol(r).hoistableScripts,a=t.get(n),a||(a={type:"script",instance:null,count:0,state:null},t.set(n,a)),a):{type:"void",instance:null,count:0,state:null};default:throw Error(z(444,e))}}function Tl(e){return'href="'+aa(e)+'"'}function tu(e){return'link[rel="stylesheet"]['+e+"]"}function F1(e){return Oe({},e,{"data-precedence":e.precedence,precedence:null})}function p3(e,t,n,a){if(t=e.querySelector('link[rel="preload"][as="style"]['+t+"]")){if(t[Bc]!==!0){a.loading=1;return}}else t=e.createElement("link"),t[Bc]=!0,t.onload=t.onerror=k0.bind(null,t),jt(t,"link",n),Nt(t),e.head.appendChild(t);a.preload=t,t.addEventListener("load",function(){return a.loading|=1}),t.addEventListener("error",function(){return a.loading|=2})}function _l(e){return'[src="'+aa(e)+'"]'}function nu(e){return"script[async]"+e}function Fy(e,t,n){if(t.count++,t.instance===null)switch(t.type){case"style":var a=e.querySelector('style[data-href~="'+aa(n.href)+'"]');if(a)return t.instance=a,Nt(a),a;var r=Oe({},n,{"data-href":n.href,"data-precedence":n.precedence,href:null,precedence:null});return a=(e.ownerDocument||e).createElement("style"),Nt(a),jt(a,"style",r),kc(a,n.precedence,e),t.instance=a;case"stylesheet":r=Tl(n.href);var o=e.querySelector(tu(r));if(o)return t.state.loading|=4,t.instance=o,Nt(o),o;a=F1(n),(r=la.get(r))&&Db(a,r),o=(e.ownerDocument||e).createElement("link"),Nt(o);var i=o;return i._p=new Promise(function(l,s){i.onload=l,i.onerror=s}),jt(o,"link",a),t.state.loading|=4,kc(o,n.precedence,e),t.instance=o;case"script":return o=_l(n.src),(r=e.querySelector(nu(o)))?(t.instance=r,Nt(r),r):(a=n,(r=la.get(o))&&(a=Oe({},n),Hb(a,r)),e=e.ownerDocument||e,r=e.createElement("script"),Nt(r),jt(r,"link",a),e.head.appendChild(r),t.instance=r);case"void":return null;default:throw Error(z(443,t.type))}else t.type==="stylesheet"&&(t.state.loading&4)===0&&(a=t.instance,t.state.loading|=4,kc(a,n.precedence,e));return t.instance}function kc(e,t,n){for(var a=n.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'),r=a.length?a[a.length-1]:null,o=r,i=0;i<a.length;i++){var l=a[i];if(l.dataset.precedence===t)o=l;else if(o!==r)break}o?o.parentNode.insertBefore(e,o.nextSibling):(t=n.nodeType===9?n.head:n,t.insertBefore(e,t.firstChild))}function Db(e,t){e.crossOrigin==null&&(e.crossOrigin=t.crossOrigin),e.referrerPolicy==null&&(e.referrerPolicy=t.referrerPolicy),e.title==null&&(e.title=t.title)}function Hb(e,t){e.crossOrigin==null&&(e.crossOrigin=t.crossOrigin),e.referrerPolicy==null&&(e.referrerPolicy=t.referrerPolicy),e.integrity==null&&(e.integrity=t.integrity)}var Sc=null;function Zy(e,t,n){if(Sc===null){var a=new Map,r=Sc=new Map;r.set(n,a)}else r=Sc,a=r.get(n),a||(a=new Map,r.set(n,a));if(a.has(e))return a;for(a.set(e,null),n=n.getElementsByTagName(e),r=0;r<n.length;r++){var o=n[r];if(!(o[Zs]||o[Dt]||e==="link"&&o.getAttribute("rel")==="stylesheet")&&o.namespaceURI!=="http://www.w3.org/2000/svg"){var i=o.getAttribute(t)||"";i=e+i;var l=a.get(i);l?l.push(o):a.set(i,[o])}}return a}function Uf(e,t,n){e=e.ownerDocument||e,e.head.insertBefore(n,t==="title"?e.querySelector("head > title"):null)}function h3(e,t,n){if(n===1||t.itemProp!=null)return!1;switch(e){case"meta":case"title":return!0;case"style":if(typeof t.precedence!="string"||typeof t.href!="string"||t.href==="")break;return!0;case"link":if(typeof t.rel!="string"||typeof t.href!="string"||t.href===""||t.onLoad||t.onError)break;return t.rel==="stylesheet"?(e=t.disabled,typeof t.precedence=="string"&&e==null):!0;case"script":if(t.async&&typeof t.async!="function"&&typeof t.async!="symbol"&&!t.onLoad&&!t.onError&&t.src&&typeof t.src=="string")return!0}return!1}function Qy(e,t){return e==="img"&&t.src!=null&&t.src!==""&&t.onLoad==null&&t.loading!=="lazy"}function Z1(e){return!(e.type==="stylesheet"&&(e.state.loading&3)===0)}function Q1(e){return(e.width||100)*(e.height||100)*(typeof devicePixelRatio=="number"?devicePixelRatio:1)*.25}function Py(e,t){typeof t.decode=="function"&&(e.imgCount++,t.complete||(e.imgBytes+=Q1(t),e.suspenseyImages.push(t)),e=m3.bind(e),t.decode().then(e,e))}function f3(e,t,n,a){if(n.type==="stylesheet"&&(typeof a.media!="string"||matchMedia(a.media).matches!==!1)&&(n.state.loading&4)===0){if(n.instance===null){var r=Tl(a.href),o=t.querySelector(tu(r));if(o){t=o._p,t!==null&&typeof t=="object"&&typeof t.then=="function"&&(e.count++,e=Ys.bind(e),t.then(e,e)),n.state.loading|=4,n.instance=o,Nt(o);return}o=t.ownerDocument||t,a=F1(a),(r=la.get(r))&&Db(a,r),o=o.createElement("link"),Nt(o);var i=o;i._p=new Promise(function(l,s){i.onload=l,i.onerror=s}),jt(o,"link",a),n.instance=o}e.stylesheets===null&&(e.stylesheets=new Map),e.stylesheets.set(n,t),(t=n.state.preload)&&(n.state.loading&3)===0&&(e.count++,n=Ys.bind(e),t.addEventListener("load",n),t.addEventListener("error",n))}}var Tc=0;function b3(e,t){return e.stylesheets&&e.count===0&&Nc(e,e.stylesheets),0<e.count||0<e.imgCount?function(n){var a=setTimeout(function(){if(e.stylesheets&&Nc(e,e.stylesheets),e.unsuspend){var o=e.unsuspend;e.unsuspend=null,o()}},6e4+t);0<e.imgBytes&&Tc===0&&(Tc=62500*z6());var r=setTimeout(function(){if(e.waitingForImages=!1,e.count===0&&(e.stylesheets&&Nc(e,e.stylesheets),e.unsuspend)){var o=e.unsuspend;e.unsuspend=null,o()}},(e.imgBytes>Tc?50:800)+t);return e.unsuspend=n,function(){e.unsuspend=null,clearTimeout(a),clearTimeout(r)}}:null}function P1(e){if(e.count===0&&(e.imgCount===0||!e.waitingForImages)){if(e.stylesheets)Nc(e,e.stylesheets);else if(e.unsuspend){var t=e.unsuspend;e.unsuspend=null,t()}}}function Ys(){this.count--,P1(this)}function m3(){this.imgCount--,P1(this)}var ed=null;function Nc(e,t){e.stylesheets=null,e.unsuspend!==null&&(e.count++,ed=new Map,t.forEach(g3,e),ed=null,Ys.call(e))}function g3(e,t){if(!(t.state.loading&4)){var n=ed.get(e);if(n)var a=n.get(null);else{n=new Map,ed.set(e,n);for(var r=e.querySelectorAll("link[data-precedence],style[data-precedence]"),o=0;o<r.length;o++){var i=r[o];(i.nodeName==="LINK"||i.getAttribute("media")!=="not all")&&(n.set(i.dataset.precedence,i),a=i)}a&&n.set(null,a)}r=t.instance,i=r.getAttribute("data-precedence"),o=n.get(i)||a,o===a&&n.set(null,r),n.set(i,r),this.count++,a=Ys.bind(this),r.addEventListener("load",a),r.addEventListener("error",a),o?o.parentNode.insertBefore(r,o.nextSibling):(e=e.nodeType===9?e.head:e,e.insertBefore(r,e.firstChild)),t.state.loading|=4}}var Nl={$$typeof:Fa,Provider:null,Consumer:null,_currentValue:Zo,_currentValue2:Zo,_threadCount:0};function x3(e,t,n,a,r,o,i,l,s){this.tag=1,this.containerInfo=e,this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.next=this.pendingContext=this.context=this.cancelPendingCommit=null,this.callbackPriority=0,this.expirationTimes=ah(-1),this.entangledLanes=this.shellSuspendCounter=this.errorRecoveryDisabledLanes=this.expiredLanes=this.warmLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=ah(0),this.hiddenUpdates=ah(null),this.identifierPrefix=a,this.onUncaughtError=r,this.onCaughtError=o,this.onRecoverableError=i,this.pooledCache=null,this.pooledCacheLanes=0,this.formState=s,this.transitionTypes=null,this.incompleteTransitions=new Map}function W1(e,t,n,a,r,o,i,l,s,u,c,p){return e=new x3(e,t,n,i,s,u,c,p,l),t=1,o===!0&&(t|=24),o=Cn(3,null,null,t),e.current=o,o.stateNode=e,t=ab(),t.refCount++,e.pooledCache=t,t.refCount++,o.memoizedState={element:a,isDehydrated:n,cache:t},ib(o),e}function J1(e){return e?(e=tl,e):tl}function ew(e,t,n,a,r,o){r=J1(r),a.context===null?a.context=r:a.pendingContext=r,a=io(t),a.payload={element:n},o=o===void 0?null:o,o!==null&&(a.callback=o),n=lo(e,a,t),n!==null&&(En(n,e,t),vs(n,e,t))}function Wy(e,t){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var n=e.retryLane;e.retryLane=n!==0&&n<t?n:t}}function $b(e,t){Wy(e,t),(e=e.alternate)&&Wy(e,t)}function tw(e){if(e.tag===13||e.tag===31){var t=di(e,67108864);t!==null&&En(t,e,67108864),$b(e,67108864)}}function Jy(e){if(e.tag===13||e.tag===31){var t=qn();t=qf(t);var n=di(e,t);n!==null&&En(n,e,t),$b(e,t)}}var Al=!0;function y3(e,t,n,a){var r=W.T;W.T=null;var o=ve.p;try{ve.p=2,Ub(e,t,n,a)}finally{ve.p=o,W.T=r}}function v3(e,t,n,a){var r=W.T;W.T=null;var o=ve.p;try{ve.p=8,Ub(e,t,n,a)}finally{ve.p=o,W.T=r}}function Ub(e,t,n,a){if(Al){var r=jf(a);if(r===null)Ah(e,t,a,td,n),e0(e,a);else if(k3(r,e,t,n,a))a.stopPropagation();else if(e0(e,a),t&4&&-1<w3.indexOf(e)){for(;r!==null;){var o=Ml(r);if(o!==null)switch(o.tag){case 3:if(o=o.stateNode,o.current.memoizedState.isDehydrated){var i=Xo(o.pendingLanes);if(i!==0){var l=o;for(l.pendingLanes|=2,l.entangledLanes|=2;i;){var s=1<<31-Xn(i);l.entanglements[1]|=s,i&=~s}nr(o),(ye&6)===0&&(Zc=Yn()+500,eu(0,!1))}}break;case 31:case 13:l=di(o,2),l!==null&&En(l,o,2),gd(),$b(o,2)}if(o=jf(a),o===null&&Ah(e,t,a,td,n),o===r)break;r=o}r!==null&&a.stopPropagation()}else Ah(e,t,a,null,n)}}function jf(e){return e=Ff(e),jb(e)}var td=null;function jb(e){if(td=null,e=Ko(e),e!==null){var t=qs(e);if(t===null)e=null;else{var n=t.tag;if(n===13){if(e=i0(t),e!==null)return e;e=null}else if(n===31){if(e=l0(t),e!==null)return e;e=null}else if(n===3){if(t.stateNode.current.memoizedState.isDehydrated)return t.tag===3?t.stateNode.containerInfo:null;e=null}else t!==e&&(e=null)}}return td=e,null}function nw(e){switch(e){case"beforetoggle":case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"seeked":case"submit":case"toggle":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"fullscreenerror":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 2;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"resize":case"scroll":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 8;case"message":switch(LA()){case h0:return 2;case f0:return 8;case Rc:case DA:return 32;case b0:return 268435456;default:return 32}default:return 32}}var If=!1,po=null,ho=null,fo=null,Gs=new Map,Xs=new Map,Pr=[],w3="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");function e0(e,t){switch(e){case"focusin":case"focusout":po=null;break;case"dragenter":case"dragleave":ho=null;break;case"mouseover":case"mouseout":fo=null;break;case"pointerover":case"pointerout":Gs.delete(t.pointerId);break;case"gotpointercapture":case"lostpointercapture":Xs.delete(t.pointerId)}}function us(e,t,n,a,r,o){return e===null||e.nativeEvent!==o?(e={blockedOn:t,domEventName:n,eventSystemFlags:a,nativeEvent:o,targetContainers:[r]},t!==null&&(t=Ml(t),t!==null&&tw(t)),e):(e.eventSystemFlags|=a,t=e.targetContainers,r!==null&&t.indexOf(r)===-1&&t.push(r),e)}function k3(e,t,n,a,r){switch(t){case"focusin":return po=us(po,e,t,n,a,r),!0;case"dragenter":return ho=us(ho,e,t,n,a,r),!0;case"mouseover":return fo=us(fo,e,t,n,a,r),!0;case"pointerover":var o=r.pointerId;return Gs.set(o,us(Gs.get(o)||null,e,t,n,a,r)),!0;case"gotpointercapture":return o=r.pointerId,Xs.set(o,us(Xs.get(o)||null,e,t,n,a,r)),!0}return!1}function aw(e){var t=Ko(e.target);if(t!==null){var n=qs(t);if(n!==null){if(t=n.tag,t===13){if(t=i0(n),t!==null){e.blockedOn=t,Ax(e.priority,function(){Jy(n)});return}}else if(t===31){if(t=l0(n),t!==null){e.blockedOn=t,Ax(e.priority,function(){Jy(n)});return}}else if(t===3&&n.stateNode.current.memoizedState.isDehydrated){e.blockedOn=n.tag===3?n.stateNode.containerInfo:null;return}}}e.blockedOn=null}function Ac(e){if(e.blockedOn!==null)return!1;for(var t=e.targetContainers;0<t.length;){var n=jf(e.nativeEvent);if(n===null){n=e.nativeEvent;var a=new n.constructor(n.type,n);Gh=a,n.target.dispatchEvent(a),Gh=null}else return t=Ml(n),t!==null&&tw(t),e.blockedOn=n,!1;t.shift()}return!0}function t0(e,t,n){Ac(e)&&n.delete(t)}function S3(){If=!1,po!==null&&Ac(po)&&(po=null),ho!==null&&Ac(ho)&&(ho=null),fo!==null&&Ac(fo)&&(fo=null),Gs.forEach(t0),Xs.forEach(t0)}function ic(e,t){e.blockedOn===t&&(e.blockedOn=null,If||(If=!0,xt.unstable_scheduleCallback(xt.unstable_NormalPriority,S3)))}var lc=null;function n0(e){lc!==e&&(lc=e,xt.unstable_scheduleCallback(xt.unstable_NormalPriority,function(){lc===e&&(lc=null);for(var t=0;t<e.length;t+=3){var n=e[t],a=e[t+1],r=e[t+2];if(typeof a!="function"){if(jb(a||n)===null)continue;break}var o=Ml(n);o!==null&&(e.splice(t,3),t-=3,of(o,{pending:!0,data:r,method:n.method,action:a},a,r))}}))}function Cl(e){function t(s){return ic(s,e)}po!==null&&ic(po,e),ho!==null&&ic(ho,e),fo!==null&&ic(fo,e),Gs.forEach(t),Xs.forEach(t);for(var n=0;n<Pr.length;n++){var a=Pr[n];a.blockedOn===e&&(a.blockedOn=null)}for(;0<Pr.length&&(n=Pr[0],n.blockedOn===null);)aw(n),n.blockedOn===null&&Pr.shift();if(n=(e.ownerDocument||e).$$reactFormReplay,n!=null)for(a=0;a<n.length;a+=3){var r=n[a],o=n[a+1],i=r[Rn]||null;if(typeof o=="function")i||n0(n);else if(i){var l=null;if(o&&o.hasAttribute("formAction")){if(r=o,i=o[Rn]||null)l=i.formAction;else if(jb(r)!==null)continue}else l=i.action;typeof l=="function"?n[a+1]=l:(n.splice(a,3),a-=3),n0(n)}}}function rw(){function e(o){o.canIntercept&&o.info==="react-transition"&&o.intercept({handler:function(){return new Promise(function(i){return r=i})},focusReset:"manual",scroll:"manual"})}function t(){r!==null&&(r(),r=null),a||setTimeout(n,20)}function n(){if(!a&&!navigation.transition){var o=navigation.currentEntry;o&&o.url!=null&&navigation.navigate(o.url,{state:o.getState(),info:"react-transition",history:"replace"})}}if(typeof navigation=="object"){var a=!1,r=null;return navigation.addEventListener("navigate",e),navigation.addEventListener("navigatesuccess",t),navigation.addEventListener("navigateerror",t),setTimeout(n,100),function(){a=!0,navigation.removeEventListener("navigate",e),navigation.removeEventListener("navigatesuccess",t),navigation.removeEventListener("navigateerror",t),r!==null&&(r(),r=null)}}}function Ib(e){this._internalRoot=e}vd.prototype.render=Ib.prototype.render=function(e){var t=this._internalRoot;if(t===null)throw Error(z(409));var n=t.current,a=qn();ew(n,a,e,t,null,null)};vd.prototype.unmount=Ib.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var t=e.containerInfo;ew(e.current,2,null,e,null,null),gd(),t[El]=null}};function vd(e){this._internalRoot=e}vd.prototype.unstable_scheduleHydration=function(e){if(e){var t=w0();e={blockedOn:null,target:e,priority:t};for(var n=0;n<Pr.length&&t!==0&&t<Pr[n].priority;n++);Pr.splice(n,0,e),n===0&&aw(e)}};var a0=r0.version;if(a0!=="19.3.1")throw Error(z(527,a0,"19.3.1"));ve.findDOMNode=function(e){var t=e._reactInternals;if(t===void 0)throw typeof e.render=="function"?Error(z(188)):(e=Object.keys(e).join(","),Error(z(268,e)));return e=TA(t),e=e!==null?s0(e):null,e=e===null?null:e.stateNode,e};var T3={bundleType:0,version:"19.3.1",rendererPackageName:"react-dom",currentDispatcherRef:W,reconcilerVersion:"19.3.1"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"&&(cs=__REACT_DEVTOOLS_GLOBAL_HOOK__,!cs.isDisabled&&cs.supportsFiber))try{Vs=cs.inject(T3),Gn=cs}catch{}var cs;wd.createRoot=function(e,t){if(!o0(e))throw Error(z(299));var n=!1,a="",r=$v,o=Uv,i=jv;return t!=null&&(t.unstable_strictMode===!0&&(n=!0),t.identifierPrefix!==void 0&&(a=t.identifierPrefix),t.onUncaughtError!==void 0&&(r=t.onUncaughtError),t.onCaughtError!==void 0&&(o=t.onCaughtError),t.onRecoverableError!==void 0&&(i=t.onRecoverableError)),t=W1(e,1,!1,null,null,n,a,null,r,o,i,rw),e[El]=t.current,Ob(e),new Ib(t)};wd.hydrateRoot=function(e,t,n){if(!o0(e))throw Error(z(299));var a=!1,r="",o=$v,i=Uv,l=jv,s=null;return n!=null&&(n.unstable_strictMode===!0&&(a=!0),n.identifierPrefix!==void 0&&(r=n.identifierPrefix),n.onUncaughtError!==void 0&&(o=n.onUncaughtError),n.onCaughtError!==void 0&&(i=n.onCaughtError),n.onRecoverableError!==void 0&&(l=n.onRecoverableError),n.formState!==void 0&&(s=n.formState)),t=W1(e,1,!0,t,n??null,a,r,s,o,i,l,rw),t.context=J1(null),n=t.current,a=qn(),a=qf(a),r=io(a),r.callback=null,lo(n,r,a),n=a,t.current.lanes=n,Fs(t,n),nr(t),e[El]=t.current,Ob(e),new vd(t)};wd.version="19.3.1"});var sw=Ia((rL,lw)=>{"use strict";function iw(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(iw)}catch(e){console.error(e)}}iw(),lw.exports=ow()});var rk=Ia(kd=>{"use strict";/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var g5=Symbol.for("react.transitional.element"),x5=Symbol.for("react.fragment");function ak(e,t,n){var a=null;if(n!==void 0&&(a=""+n),t.key!==void 0&&(a=""+t.key),"key"in t){n={};for(var r in t)r!=="key"&&(n[r]=t[r])}else n=t;return t=n.ref,{$$typeof:g5,type:e,key:a,ref:t!==void 0?t:null,props:n}}kd.Fragment=x5;kd.jsx=ak;kd.jsxs=ak});var N=Ia((jD,ok)=>{"use strict";ok.exports=rk()});var Ug=S(j(),1),K4=S(sw(),1);var uw=`/* Hermes GenUI: every class starts with hb- so nothing leaks into the app.
   Colours come from Hermes's own theme variables, so blocks follow the active theme (built in or installed) and light
   and dark mode. A theme only gives Hermes a few seed colours; Hermes mixes them into its --ui-* variables, and its own
   buttons, lines and cards use those. Blocks read the same variables, so they match any theme without knowing its
   name. Each one keeps a fallback, for older hosts and pages drawn outside Hermes. */
/* Type follows the chat. Hermes Desktop keeps a reply's text size in --conversation-text-font-size (14px at 100%,
   times the reader's text-size setting), and --hb-px is one pixel of it. Every size in the blocks is written
   calc(N * var(--hb-px, 1px)), so a board at 150% is the board at 100% made 1.5x, its tables and paragraphs too.
   Where the variable is missing (hermes dashboard, a page, anything drawn outside a board) N px is exactly what
   always shipped. The unit never drops below 1px: smaller chat text (compact density, a text size under 100%)
   leaves a board at the size it always drew, bigger text still grows it. The host draws three pieces beside a board
   rather than inside it, the drawing note, the living row and the send note, so they carry the unit too. Measured
   in real Chrome by tests/test_text_scale_chrome.py. */
.hb-blocks, .hb-tag, .hb-state, .hb-live, .hb-send-note { --hb-px: max(1px, calc(var(--conversation-text-font-size, 14px) / 14)); }
.hb-blocks {
  --hb-ink: var(--foreground, #1f2328);
  --hb-ink-2: var(--ui-text-secondary, color-mix(in srgb, var(--hb-ink) 80%, transparent));
  --hb-muted: var(--ui-text-tertiary, color-mix(in srgb, var(--hb-ink) 55%, transparent));
  --hb-line: var(--ui-stroke-tertiary, color-mix(in srgb, var(--hb-ink) 10%, transparent));
  --hb-card: var(--ui-bg-card, color-mix(in srgb, var(--hb-ink) 3%, transparent));
  --hb-well: var(--ui-bg-quaternary, color-mix(in srgb, var(--hb-ink) 6%, transparent));
  /* The theme's accent: Hermes's own controls use --ui-accent. Some themes keep a pale "primary" for text on dark
     chrome (Midnight, Ember, Mono, Slate), so the primary is only the fallback. */
  --hb-accent: var(--ui-accent, var(--theme-primary, #2f6fed));
  --hb-accent-soft: color-mix(in srgb, var(--hb-accent) 13%, transparent);
  --hb-accent-ink: color-mix(in srgb, var(--hb-accent) 85%, var(--hb-ink));
  /* Text on a solid accent fill: Hermes picks black or white to read on the theme's accent; white only as a fallback. */
  --hb-on-accent: var(--dt-midground-foreground, #fff);
  --hb-good: var(--ui-success, #1a7f37);
  --hb-warn: #c2410c;
  /* A red for a value in a bad band (a load over its limit): the theme's destructive colour. */
  --hb-bad: var(--ui-danger, var(--dt-destructive, #b42318));
  /* The page behind the blocks, for the few marks that must hide what's under them (a progress checkpoint). */
  --hb-surface: var(--background, Canvas);
  /* A raised card (a chart's hover card). */
  --hb-shadow: 0 8px 28px rgba(15, 20, 30, 0.14), 0 1px 3px rgba(15, 20, 30, 0.1);
  /* One curve for everything that moves: transform, opacity and entrance animations. A colour or border
     fade keeps the browser's own ease, which is right for a tint. */
  --hb-ease-out: cubic-bezier(0.2, 0.8, 0.2, 1);
  /* Series colours in the order they are handed out, checked so neighbours stay apart for colour-blind readers:
     blue, amber, green, violet, cyan, red, lime, pink. */
  --hb-chart-1: #4f7cff;
  --hb-chart-2: #f59e0b;
  --hb-chart-3: #10b981;
  --hb-chart-4: #8b5cf6;
  --hb-chart-5: #06b6d4;
  --hb-chart-6: #ef4444;
  --hb-chart-7: #84cc16;
  --hb-chart-8: #ec4899;

  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 8px 0;
  /* A board stops at a comfortable reading width on a wide screen. A host can lift this cap when it gives
     the board a whole page or wide pane. */
  max-width: 1100px;
  color: var(--hb-ink);
  font-family: var(--dt-font-sans, inherit);
  font-size: calc(14 * var(--hb-px, 1px));
  line-height: 1.45;
}
/* A host that gives a board a wide page or pane can opt into filling that space; chat leaves the 1100px
   reading width unchanged. */
[data-hb-fill] .hb-blocks, .hb-blocks[data-hb-fill] { max-width: none; }
/* Dark mode (Hermes puts .dark on the page): the warning orange lightened to read on a dark background, a deeper
   shadow. */
.dark .hb-blocks {
  --hb-warn: #f0883e;
  --hb-bad: var(--ui-danger, var(--dt-destructive, #f0796c));
  --hb-shadow: 0 8px 28px rgba(0, 0, 0, 0.5), 0 1px 3px rgba(0, 0, 0, 0.4);
}
/* A stronger line, for chart axes, checkboxes and inputs. */
.hb-blocks { --hb-line-strong: var(--ui-stroke-secondary, color-mix(in srgb, var(--hb-ink) 18%, transparent)); }
.hb-blocks * { box-sizing: border-box; }
/* The chat wraps text "anywhere", which lets a label in a flex row shrink to one letter per line. Blocks wrap only
   between words (long words still break when they must). */
.hb-blocks { overflow-wrap: break-word; }
/* The chat's prose styles give images, figures and tables their own margins; blocks place their own. */
.hb-blocks img, .hb-blocks figure, .hb-blocks table { margin: 0; }
/* Block placement: a board puts a block off the left by drawing it inside a .hb-place box, which fills the column
   or cell just as the block did and keeps a plain block layout inside. That is the point: a block in a plain block
   context sizes exactly as it sized unwrapped (a capped card stays its cap, a fit-content table keeps hugging), and
   the auto margin then shares out only the space the block left over. A block that fills the width (a long line, a
   table card, prose) shifts by nothing. Never auto-margin a block in a flex column: the margin stops the stretch
   and the block collapses to its content. Left is how blocks sit already, so a board with no ask anywhere grows no
   .hb-place at all.
   The two classes compound on purpose: a block's own root reset (.hb-chart { margin: 0 } in chart.css, the host's
   figure margin in the line above) ties a single placement class on specificity and wins on load order alone \u2014
   block css is joined after tokens. Compounded, the ask (0,2,0) outranks every root reset (0,1,0 and 0,1,1), so a
   chart asked to center centers like every other card (measured in real Chrome: symmetric margins, never flush
   left). Placed cards keep the width caps their own rules give them; those are duplicated through the wrapper in
   each block's css. */
.hb-place { display: flow-root; }
.hb-place.hb-place-center > * { margin-inline: auto; }
.hb-place.hb-place-right > * { margin-inline-start: auto; margin-inline-end: 0; }
/* Text voice: how the words inside a block read (the model's \`text_align\`, the block's word or the board's
   default). The voice is a class on the block's wrapper and reaches the words by inheritance; a text-align only
   moves words that sit in a line box filling the available width, so where a block keeps its words in a
   shrink-wrapped box, the voice first opens that box (below). The box stays exactly where placement put it, and
   only blocks whose draw is words (heading, text, stat, callout) ever carry it. Left is how words read anyway,
   so a board with no ask grows no class and no wrapper. */
.hb-ta-center { text-align: center; }
.hb-ta-right { text-align: right; }
/* The line width a voice needs: text-align is no property of a shrink-wrapped flex item \u2014 a body that hugs its
   words has no free line for the words to travel on. heading and text are block boxes that already fill their
   column; a lone stat card fills its column and its label, value and change lines stretch across the card; only
   the callout sets its words in a non-growing body beside the fixed icon, so where a voice asks, that body is
   opened to the row beside the icon. Scoped to the voice classes on purpose: a callout nobody asked about keeps
   every rect it always had. A new text-bearing kind joins TEXT_BEARING (core/Blocks.tsx) only once its words
   measure at their voice in the Chrome probe (tests/test_layout_alignment.py). */
.hb-ta-center .hb-callout-body, .hb-ta-right .hb-callout-body { flex: 1 1 auto; min-width: 0; }
/* A placed kpis row (maintainer note 2): the cards are no ordinary card \u2014 the row is one grid whose auto-fill
   tracks eat the whole column and park the cards left, so an auto margin on a box that wide never moves
   (and the wrapper, display:flow-root, fills the width by design). Placed, the empty tracks collapse
   (auto-fit) and the used ones gather where the ask put them; the grid's box keeps filling the column and a
   card's own rects stay exactly as the unplaced row measured them. Left asks grow no wrapper at all, so the
   shipped default row is untouched by these rules \u2014 every selector here sits under a placement class. */
.hb-place.hb-place-center > .hb-kpis,
.hb-place.hb-place-right > .hb-kpis { grid-template-columns: repeat(auto-fit, minmax(130px, 200px)); }
.hb-place.hb-place-center > .hb-kpis { justify-content: center; }
.hb-place.hb-place-right > .hb-kpis { justify-content: end; }
/* The follow-up strip: the quiet line of taps (core/FollowUps.tsx) a board grows when its envelope offers
   follow-ups. The row is width:0 + min-width:100% on purpose \u2014 the same trick a shipped tools row uses:
   it fills the board's column without ever contributing its own width to a fit-content hug, so the strip can
   never widen a board that hugs. Pills WRAP their labels and the row WRAPS its pills: the whole message is the
   point of the tap, so no board is too narrow to read one \u2014 height may grow, width never, nothing clips, no
   nowrap and no ellipsis. Pinned in real Chrome by tests/test_follow_ups_chrome.py. */
.hb-followups {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px 8px;
  width: 0;
  min-width: 100%;
  box-sizing: border-box;
  padding: 2px 0 0;
}
.hb-followups .hb-pill {
  flex: 0 1 auto;
  min-width: 0;
  min-height: 28px;
  padding: 4px 12px;
  font-size: calc(12 * var(--hb-px, 1px));
}
.hb-followups .hb-followup-label { min-width: 0; white-space: normal; overflow-wrap: anywhere; }
/* The word the strip says is only ever the host's own answer to the LAST tap (core/FollowUps.tsx), and it
   follows the row's rule: WRAP, never clip \u2014 height may grow, width never. At rest it carries no text and
   costs the board nothing. */
.hb-followups-said {
  flex: 0 1 auto;
  min-width: 0;
  white-space: normal;
  overflow-wrap: anywhere;
  font-size: calc(12 * var(--hb-px, 1px));
  color: var(--hb-muted);
}

/* The provenance footer: one quiet line a board grows under itself. It speaks only the board's own source
   data that the flow has not already shown \u2014 a board drawing a source block says its sources there, once,
   and the line echoes nothing (maintainer note 2026-11-25) \u2014 plus, when and only when the plugin host itself
   knows this view keeps refreshing (a kept dashboard), the word Live, which stands alone when the page has
   no source block at all (Today's shape). Nothing new is asked of the model; the parts are plain spans of
   the line's own voice. The badge always carries its word; colour (the existing good green for Live) only
   sits beside it. A board with nothing to say and no live host never grows this node at all. */
.hb-provenance {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px;
  margin-top: 2px;
  font-size: calc(11.5 * var(--hb-px, 1px));
  color: var(--hb-muted);
}
.hb-provenance-dot { opacity: 0.7; }
.hb-provenance-badge {
  padding: 0 7px;
  border: 1px solid var(--hb-line-strong);
  border-radius: 999px;
  font-size: calc(10.5 * var(--hb-px, 1px));
  color: var(--hb-ink-2);
}
.hb-provenance-badge[data-live="live"] {
  color: var(--hb-good);
  border-color: color-mix(in srgb, var(--hb-good) 45%, transparent);
}
`;var cw=`/* Pieces several blocks share: cards, chips, pill buttons and the motion they use. */
/* A block that threw while drawing: a quiet one-line note in its place (core/Blocks.tsx). */
/* :is(.hb-blocks, .hb-tag) p.x outranks the Desktop rule font-size: inherit on every p, li, blockquote and pre
   in a reply (0,2,0), so a block keeps its own paragraph size there; .x alone still draws it anywhere else. */
.hb-block-failed, :is(.hb-blocks, .hb-tag) p.hb-block-failed {
  margin: 0;
  font-size: calc(12 * var(--hb-px, 1px));
  line-height: calc(18 * var(--hb-px, 1px));
  color: var(--hb-muted);
}
/* Cards */
.hb-card {
  background: var(--hb-card);
  border: 1px solid var(--hb-line);
  border-radius: 16px;
  padding: 14px 16px;
}
.hb-card-title {
  font-size: calc(16 * var(--hb-px, 1px));
  line-height: calc(22 * var(--hb-px, 1px));
  font-weight: 700;
  letter-spacing: -0.01em;
}
/* Chips */
.hb-chip {
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  gap: 4px;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: calc(12 * var(--hb-px, 1px));
  font-weight: 600;
  line-height: calc(18 * var(--hb-px, 1px));
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.hb-chip-soft { background: var(--hb-accent-soft); color: var(--hb-accent-ink); }
.hb-chip-good { background: color-mix(in srgb, var(--hb-good) 14%, transparent); color: var(--hb-good); }
.hb-chip-warn { background: color-mix(in srgb, var(--hb-warn) 13%, transparent); color: var(--hb-warn); }
.hb-chip-plain { background: var(--hb-well); color: var(--hb-ink-2); }
/* Pill buttons that act (actions, button, a form's Send): soft for buttons in a reply, solid for a form's Send. */
.hb-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  max-width: 100%;
  padding: 7px 14px;
  border: 0;
  border-radius: 999px;
  background: var(--hb-accent-soft);
  color: var(--hb-accent-ink);
  font: inherit;
  font-size: calc(13.5 * var(--hb-px, 1px));
  font-weight: 600;
  line-height: calc(18 * var(--hb-px, 1px));
  text-align: left;
  text-decoration: none;
  cursor: pointer;
  transition: background 0.15s ease, transform 0.1s var(--hb-ease-out);
}
.hb-pill svg { flex: none; }
.hb-pill:hover { background: color-mix(in srgb, var(--hb-accent) 22%, transparent); }
.hb-pill:active { transform: scale(0.97); }
.hb-pill:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: 2px; }
.hb-pill-solid { background: var(--hb-accent); color: var(--hb-on-accent); }
.hb-pill-solid:hover { background: color-mix(in srgb, var(--hb-accent) 86%, #000); }
.hb-pill:disabled { opacity: 0.45; cursor: default; transform: none; }
.hb-pill-solid:disabled:hover { background: var(--hb-accent); }
/* Motion: a panel appearing (section, tabs, photo overlay) and a bar growing (bar, progress). */
.hb-appear { animation: hb-appear 0.22s var(--hb-ease-out); }
@keyframes hb-appear { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }
@keyframes hb-grow { from { transform: scaleX(0); } }
@media (prefers-reduced-motion: reduce) {
  .hb-pill { transition: none; }
  .hb-appear { animation: none; }
}
`;var dw=`/* The block tag's own states */
.hb-state {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 8px 0;
  padding: 10px 14px;
  max-width: 100%;
  border-radius: 14px;
  background: color-mix(in srgb, var(--foreground, #1f2328) 5%, transparent);
  color: var(--ui-text-tertiary, #6b7280);
  font-size: calc(13 * var(--hb-px, 1px));
}
.hb-pulse { animation: hb-pulse 1.2s ease-in-out infinite; }
@keyframes hb-pulse { 50% { opacity: 0.45; } }
@media (prefers-reduced-motion: reduce) {
  .hb-pulse { animation: none; }
}

/* --- Living Boards ---------------------------------------------------------------------------
   The quiet row a live board says under itself, and the pointer a later tag of the same address
   draws instead of a second board. Both sit OUTSIDE .hb-blocks (the board's own DOM is untouched)
   and animate nothing: with no motion of their own there is nothing for prefers-reduced-motion
   to still. Colors ride the app's own variables with fallbacks, as the chrome row's do. */
.hb-live {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 14px;
  align-items: center;
  margin-top: 10px;
  padding: 6px 10px;
  border: 1px solid color-mix(in srgb, var(--foreground, #1f2328) 10%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, var(--background, #ffffff) 60%, transparent);
  color: var(--ui-text-tertiary, #6b7280);
  font-size: calc(12 * var(--hb-px, 1px));
  line-height: 1.5;
  overflow-wrap: anywhere;
}
.hb-live-line { display: inline-flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.hb-live-mark { color: var(--ui-success, #1a7f37); }
.hb-live-version { font-weight: 600; color: var(--foreground, #1f2328); }
.hb-live-addr {
  font-family: ui-monospace, monospace;
  font-size: calc(11 * var(--hb-px, 1px));
  padding: 1px 6px;
  border-radius: 6px;
  background: color-mix(in srgb, var(--foreground, #1f2328) 7%, transparent);
}
.hb-live-history, .hb-live-back, .hb-link-chip {
  border: 1px solid color-mix(in srgb, var(--foreground, #1f2328) 14%, transparent);
  border-radius: 999px;
  background: transparent;
  color: inherit;
  font: inherit;
  padding: 1px 10px;
  cursor: pointer;
}
.hb-live-history[aria-pressed="true"], .hb-link-chip[aria-expanded="true"] {
  border-color: var(--theme-primary, #e0a83c);
  color: var(--foreground, #1f2328);
}
.hb-links { display: inline-flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.hb-links-label { font-style: italic; }
.hb-link { display: contents; }
.hb-linked {
  width: 100%;
  margin-top: 4px;
  padding: 10px 12px;
  border: 1px dashed color-mix(in srgb, var(--foreground, #1f2328) 22%, transparent);
  border-radius: 10px;
}
.hb-linked-head {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 8px;
  color: var(--ui-text-tertiary, #6b7280);
  font-size: calc(12 * var(--hb-px, 1px));
  overflow-wrap: anywhere;
}
.hb-linked-gone { color: var(--ui-text-tertiary, #6b7280); font-style: italic; }
.hb-live-pointer {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
  margin: 6px 0;
  color: var(--ui-text-tertiary, #6b7280);
  font-size: calc(13 * var(--hb-px, 1px));
  overflow-wrap: anywhere;
}
/* Export affordance (host/ExportChrome.tsx): deterministic host acts \u2014 a chart's PNG (the SVG kinds and
   the DOM-drawn bars alike), a table's CSV, and the whole board's Markdown (from the ONE host writer, the
   /blocks/<id>/markdown door) or JSON (the stored envelope the page already holds). The board menu sits in
   the tag's top corner, in ONE STACK with #72's expand button: the expand owns the
   very top (6px), the board menu rides below it (42px), its popover below both (74px) \u2014 all at the tag's right
   edge, never sharing a spot. A block's own corner control (host/ExportChrome.tsx cornerOf) knows this stack's
   width and band and slides LEFT of it, clamped inside its own block. The per-block corner buttons live in a layer OUTSIDE .hb-blocks: the
   board's drawing stays exactly what it always was, the one mounted instance is never re-rendered by the
   chrome, and the walk pairs data with the elements the reader is looking at. Every exportable block's
   button is ALWAYS in the DOM and in the tab order (keyboard readers reach it without a mouse); at rest
   it is merely invisible and unreachable to the pointer (opacity 0, pointer-events none \u2014 neither keeps
   focus away), and the pointer lights its corner while any focus, especially a keyboard one, shows it
   whole. The menu's word (a failure) and the corner's word (no 2D painting here) WRAP: they may grow
   taller, never wider than their box, the rule every status word here keeps. Controls sit outside
   .hb-blocks, so --hb-* tokens are undefined here: the app tokens, with fallbacks. The tag itself takes
   position:relative and no part in layout beyond what it had \u2014 it only anchors the layer and the menu. */
.hb-export {
  position: absolute;
  top: 42px;
  right: 6px;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 1px solid color-mix(in srgb, var(--foreground, #1f2328) 14%, transparent);
  border-radius: 8px;
  background: color-mix(in srgb, var(--background, #ffffff) 85%, transparent);
  color: var(--ui-text-tertiary, #6b7280);
  cursor: pointer;
  opacity: 0;
}

/* Expand / full-screen board (host/BlockTag.tsx): the images strip's full-size overlay pattern, raised to a
   whole board \u2014 the photo scrim's own numbers (fixed, same z, same appear animation) and the same way of
   closing (Escape, the scrim, a close control). One honest correction: a stateless photo may be re-drawn at
   full size, a board may not \u2014 its blocks carry live state. So the host wrapper (.hb-board-host) is a plain
   block container at rest, costing the inline board nothing, and IS the dialog while expanded: the ONE drawn
   .hb-blocks is lifted into it, not duplicated, and settles back into flow on close. The control lives
   OUTSIDE .hb-blocks and out of flow (absolute); it stays quiet until the pointer is on the board or the key
   reaches it. Inside the dialog the board's 1100px reading cap lifts, so full-width blocks ride the wider
   container, while every .hb-blocks > X cap (the 720px cards, the fit-content table) is the board's own rule
   and keeps its number in both views. Chrome measures exactly that (tests/test_expand_fullscreen.py). */
.hb-tag { position: relative; }
.hb-expand {
  position: absolute;
  top: 6px;
  right: 6px;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 1px solid color-mix(in srgb, var(--foreground, #1f2328) 14%, transparent);
  border-radius: 8px;
  background: color-mix(in srgb, var(--background, #ffffff) 85%, transparent);
  color: var(--ui-text-tertiary, #6b7280);
  cursor: pointer;
  opacity: 0;
}
.hb-tag:hover .hb-expand, .hb-expand:focus-visible { opacity: 1; }
@media (prefers-reduced-motion: reduce) {
  .hb-expand { transition: none; }
}
.hb-board-overlay {
  position: fixed;
  inset: 0;
  z-index: 2147483000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px;
  background: rgba(0, 0, 0, 0.82);
  animation: hb-appear 0.18s ease-out;
}
/* The wider container, in the ONE shipped rule: the expanded board box is a single element \u2014 it sheds the
   reading cap and its margin (folded into the panel's own padding) and carries the paper of its own accord.
   The caps are .hb-blocks > X rules, scoped to the blocks themselves \u2014 this selector reaches none of them. */
.hb-board-overlay .hb-blocks {
  box-sizing: border-box;
  width: min(1600px, 100%);
  max-width: none;
  max-height: 100%;
  overflow: auto;
  margin: 0;
  padding: 24px;
  border-radius: 16px;
  background: var(--background, Canvas);
}
/* The expanded box caps its height and scrolls, so its blocks keep their own height: as flex items they would
   otherwise shrink to fit, and a card that clips its overflow (a table) collapses to a thin strip. */
.hb-board-overlay .hb-blocks > *,
.hb-board-overlay .hb-blocks > .hb-slot > * { flex-shrink: 0; }  /* a slot draws no box: its block is the item */
.hb-overlay-close {
  position: absolute;
  top: 14px;
  right: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 9px;
  background: rgba(0, 0, 0, 0.45);
  color: #fff;
  cursor: pointer;
}
.hb-overlay-close:hover { background: rgba(0, 0, 0, 0.65); }

.hb-tag:hover .hb-export, .hb-export:focus-visible, .hb-export[aria-expanded="true"] { opacity: 1; }
.hb-export-menu {
  position: absolute;
  top: 74px;
  right: 6px;
  z-index: 3;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 150px;
  max-width: 240px;
  padding: 4px;
  border: 1px solid color-mix(in srgb, var(--foreground, #1f2328) 14%, transparent);
  border-radius: 10px;
  background: var(--background, #ffffff);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
}
.hb-export-menu > button {
  display: block;
  width: 100%;
  padding: 6px 10px;
  border: 0;
  border-radius: 7px;
  background: none;
  color: var(--foreground, #1f2328);
  font: inherit;
  font-size: calc(13 * var(--hb-px, 1px));
  text-align: left;
  cursor: pointer;
}
.hb-export-menu > button:hover, .hb-export-menu > button:focus-visible {
  background: color-mix(in srgb, var(--foreground, #1f2328) 7%, transparent);
}
.hb-export-failed {
  padding: 4px 10px 6px;
  color: var(--ui-text-tertiary, #6b7280);
  font-size: calc(12 * var(--hb-px, 1px));
  white-space: normal;
  overflow-wrap: anywhere;
}
.hb-export-layer { position: absolute; inset: 0; z-index: 2; pointer-events: none; }
.hb-export-btn {
  position: absolute;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  padding: 0;
  border: 1px solid color-mix(in srgb, var(--foreground, #1f2328) 14%, transparent);
  border-radius: 8px;
  background: color-mix(in srgb, var(--background, #ffffff) 88%, transparent);
  color: var(--ui-text-tertiary, #6b7280);
  cursor: pointer;
  opacity: 0;              /* invisible at rest, never in the pointer's way \u2014 and still in the tab order */
  pointer-events: none;
}
.hb-export-btn.lit, .hb-export-btn:hover, .hb-export-btn:focus-visible {
  opacity: 1;
  pointer-events: auto;
  color: var(--foreground, #1f2328);
  background: var(--background, #ffffff);
}
.hb-export-said {
  position: absolute;
  max-width: 220px;
  padding: 4px 8px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--background, #ffffff) 90%, transparent);
  color: var(--ui-text-tertiary, #6b7280);
  font-size: calc(12 * var(--hb-px, 1px));
  white-space: normal;
  overflow-wrap: anywhere;
}
/* Where a tap went when it did not reach the chat (host/spoken.tsx): one quiet line under the board. It sits in the
   reply beside the board, outside .hb-blocks and .hb-tag, and is a div, not a paragraph, so the host rules for
   reply paragraphs (their font size and gap) never reach it. */
.hb-send-note { margin: 6px 2px 0; font-size: calc(12.5 * var(--hb-px, 1px)); color: var(--hb-ink-2); }
`;var pw=`/* Small pieces: heading, text, divider, badge, link, image, bar */
.hb-heading { font-size: calc(16 * var(--hb-px, 1px)); line-height: calc(22 * var(--hb-px, 1px)); font-weight: 700; letter-spacing: -0.01em; margin-top: 4px; }
.hb-text { color: var(--hb-ink-2); }
.hb-text strong { color: var(--hb-ink); font-weight: 650; }
.hb-divider { height: 1px; background: var(--hb-line); margin: 2px 0; }

.hb-badge { display: flex; align-items: center; }
.hb-link a {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: calc(14 * var(--hb-px, 1px));
  font-weight: 600;
  color: var(--hb-accent-ink);
  text-decoration: underline;
  text-underline-offset: 2px;
}
.hb-image { margin: 0; display: flex; flex-direction: column; gap: 6px; }
.hb-image img {
  display: block;
  width: 100%;
  max-height: 300px;
  object-fit: cover;
  border: 1px solid var(--hb-line);
  border-radius: 16px;
  background: var(--hb-well);
}
.hb-image figcaption { padding: 0 4px; font-size: calc(12 * var(--hb-px, 1px)); line-height: calc(16 * var(--hb-px, 1px)); color: var(--hb-muted); }
.hb-bar { display: flex; flex-direction: column; justify-content: center; gap: 6px; padding: 11px 14px; }
.hb-bar-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 8px; font-size: calc(13 * var(--hb-px, 1px)); }
.hb-bar-label { flex: 1 0 auto; font-weight: 600; color: var(--hb-ink-2); }
.hb-bar-amount { color: var(--hb-muted); font-variant-numeric: tabular-nums; white-space: nowrap; }
.hb-bar-track { height: 8px; border-radius: 999px; background: var(--hb-accent-soft); overflow: hidden; }
.hb-bar-fill { display: block; height: 100%; border-radius: 999px; background: var(--hb-accent); }
.hb-bar-fill { transform-origin: left; animation: hb-grow 0.9s var(--hb-ease-out); }
@media (prefers-reduced-motion: reduce) {
  .hb-bar-fill { animation: none; }
}
`;var hw=`.hb-source { font-size: calc(11.5 * var(--hb-px, 1px)); color: var(--hb-muted); }
.hb-source a { color: inherit; text-decoration: underline; text-underline-offset: 2px; }
.hb-source-list { display: flex; flex-direction: column; gap: 5px; }
.hb-source-head { color: var(--hb-ink-2); font-weight: 600; }
.hb-source-rows { display: flex; flex-direction: column; gap: 4px; margin: 0; padding: 0; list-style: none; }
.hb-source-row { display: flex; flex-wrap: wrap; align-items: baseline; gap: 5px; min-width: 0; }
.hb-source-n { color: var(--hb-muted); font-variant-numeric: tabular-nums; }
.hb-source-kind {
  padding: 1px 6px; border-radius: 999px; font-size: calc(10 * var(--hb-px, 1px)); line-height: calc(15 * var(--hb-px, 1px));
  background: var(--hb-well); color: var(--hb-ink-2);
}
.hb-source-kind-web { background: var(--hb-accent-soft); color: var(--hb-accent-ink); }
.hb-source-kind-tool { color: var(--hb-good); }
.hb-source-kind-derived { color: var(--hb-warn); }
.hb-source-accessed { color: var(--hb-muted); }
.hb-source-note { flex-basis: 100%; padding-left: 16px; color: var(--hb-ink-2); }
`;var fw=`.hb-callout strong { color: var(--hb-ink); font-weight: 650; }
.hb-callout {
  display: flex;
  gap: 10px;
  padding: 11px 14px;
  border-radius: 14px;
  font-size: calc(13.5 * var(--hb-px, 1px));
  line-height: calc(19 * var(--hb-px, 1px));
}
.hb-callout-icon { flex: none; margin-top: 1px; }
.hb-callout-body { min-width: 0; color: var(--hb-ink-2); }
.hb-callout-title { font-weight: 700; color: var(--hb-ink); }
.hb-callout-info { background: var(--hb-accent-soft); }
.hb-callout-info .hb-callout-icon { color: var(--hb-accent-ink); }
.hb-callout-tip { background: color-mix(in srgb, var(--hb-good) 11%, transparent); }
.hb-callout-tip .hb-callout-icon { color: var(--hb-good); }
.hb-callout-warn { background: color-mix(in srgb, var(--hb-warn) 10%, transparent); }
.hb-callout-warn .hb-callout-icon { color: var(--hb-warn); }
`;var bw=`/* Headline numbers */
/* Cards keep a readable width (130-200px) instead of stretching across a wide chat. */
.hb-kpis {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(130px, 200px));
  gap: 8px;
}
.hb-kpi { display: flex; flex-direction: column; gap: 2px; min-width: 0; padding: 10px 12px; }
.hb-kpi-label { font-size: calc(12 * var(--hb-px, 1px)); font-weight: 500; color: var(--hb-muted); }
.hb-kpi-value {
  font-size: calc(22 * var(--hb-px, 1px));
  line-height: 1.2;
  font-weight: 650;
  letter-spacing: -0.01em;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
.hb-kpi-value-text { font-size: calc(15 * var(--hb-px, 1px)); font-weight: 700; }
/* A value nobody measured: the words in the quiet text colour, so the card doesn't read as a figure. */
.hb-kpi-value-empty { font-size: calc(15 * var(--hb-px, 1px)); font-weight: 600; color: var(--hb-muted); }
.hb-kpi-change { font-size: calc(12 * var(--hb-px, 1px)); font-weight: 600; font-variant-numeric: tabular-nums; }
.hb-kpi-up { color: var(--hb-good); }
.hb-kpi-down { color: var(--hb-warn); }
.hb-kpi-flat { color: var(--hb-muted); }
/* A card where a fall is the good news (invert_tone): the two directions keep their class and swap their tone. */
.hb-kpi-change.hb-kpi-invert.hb-kpi-up { color: var(--hb-warn); }
.hb-kpi-change.hb-kpi-invert.hb-kpi-down { color: var(--hb-good); }
.hb-kpi-spark { display: block; width: 100%; height: 28px; margin-top: 6px; overflow: visible; }
.hb-kpi-spark path {
  fill: none;
  stroke: var(--hb-chart-1);
  stroke-width: 1.75;
  stroke-linejoin: round;
  stroke-linecap: round;
  vector-effect: non-scaling-stroke;
}
/* A tile with details: a tap anywhere on it opens them, the \u24D8 is in its top-right corner (the label keeps clear of it),
   and the open details take the one place after the row (core/info/ItemPeek.tsx). */
.hb-kpi-info { position: relative; cursor: pointer; }
.hb-kpi-info > .hb-kpi-label { padding-inline-end: 22px; }
.hb-kpi-info > .hb-info-mark { position: absolute; top: 8px; right: 8px; }
`;var mw=`/* Cards: a compact wall of project cards. One border, one radius, one padding per card \u2014 no nested panels. A 2-up grid
   on a wide board, a single column when narrow. Colours are tokens only, so light/dark and every theme follow. */
.hb-cards { display: grid; gap: var(--hb-gap, 10px); align-items: start; }  /* a short card keeps its own height */
/* A board that states columns: 2, and a board that says nothing at all, keep the auto-fit that shipped boards draw. */
.hb-cards-2,
.hb-cards-auto { grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); }
.hb-cards-1 { grid-template-columns: minmax(0, 1fr); }
/* Three up needs about 1100px of THE WALL, not of the window: the same board is drawn in a chat column, in the
   Mission Control pane (~380-700px) and in the webapp, so the wall measures its own frame and collapses to two
   below ~1100px and to one below ~720px. 1099 (not 1100) because a board stops at a 1100px reading width in chat
   (tokens.css): that board is exactly the consumer's ask \u2014 three 360px cards, six on a screen \u2014 and must not
   collapse. The media queries are the fallback for engines without container queries; the container rules come
   last, so a narrow pane wins over a wide window. */
.hb-cards-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
@media (max-width: 1099px) { .hb-cards-3 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 720px) { .hb-cards-3 { grid-template-columns: minmax(0, 1fr); } }
.hb-cards-frame { container-type: inline-size; }
@container (max-width: 1099px) { .hb-cards-3 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@container (max-width: 720px) { .hb-cards-3 { grid-template-columns: minmax(0, 1fr); } }

/* A two-up wall that holds a hero: the hero takes the whole row and the cards beside it sit in exactly two tracks.
   An auto-fit would put three ordinary cards on a 1000px wall, which is not what "2-up beside a hero" means (the spec
   asks for the hero full width and the rest 2-up). The wall measures itself, so a chat column, a narrow pane and the
   webapp all collapse to one track below ~620px \u2014 about the width where two 300px cards stop fitting. */
.hb-cards-2.hb-cards-hero,
.hb-cards-auto.hb-cards-hero { grid-template-columns: repeat(2, minmax(0, 1fr)); }
@media (max-width: 620px) { .hb-cards-2.hb-cards-hero, .hb-cards-auto.hb-cards-hero { grid-template-columns: minmax(0, 1fr); } }
@container (max-width: 620px) { .hb-cards-2.hb-cards-hero, .hb-cards-auto.hb-cards-hero { grid-template-columns: minmax(0, 1fr); } }

/* Shelves: labelled groups of cards inside one block, each group its own wall. */
.hb-cards-shelves { display: flex; flex-direction: column; gap: 18px; }
.hb-card-shelf { display: flex; flex-direction: column; gap: 8px; }
.hb-card-shelf-label {
  margin: 0;
  font-size: calc(11 * var(--hb-px, 1px));
  font-weight: 650;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--hb-muted);
}

.hb-cards > .hb-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: var(--hb-card-pad-y, 14px) var(--hb-card-pad-x, 16px);
  border: 1px solid var(--hb-line);
  border-radius: 14px;
  background: var(--hb-card);
  min-width: 0;
}

/* A card that asks for the whole row (span 2 on a two-up wall): same anatomy, a slightly larger title. */
.hb-card-wide { grid-column: 1 / -1; }
.hb-card-wide .hb-card-title { font-size: calc(17 * var(--hb-px, 1px)); line-height: calc(22 * var(--hb-px, 1px)); }

.hb-card-head { display: flex; align-items: flex-start; gap: 10px; }
.hb-card-titles { min-width: 0; flex: 1; }
:where(.hb-cards > .hb-card) .hb-card-title { margin: 0; font-size: calc(15.5 * var(--hb-px, 1px)); line-height: calc(20 * var(--hb-px, 1px)); font-weight: 650; letter-spacing: -0.01em; }

.hb-card-chip {
  flex: none;
  align-self: flex-start;
  padding: 2px 10px;
  border: 1px solid currentColor;
  border-radius: 999px;
  font-size: calc(12 * var(--hb-px, 1px));
  font-weight: 700;
  line-height: calc(18 * var(--hb-px, 1px));
  letter-spacing: 0.02em;
  text-transform: capitalize;
}

/* The status chip is the card's headline word (12px, bold, tone-coloured); the tags beside it are the small print. Up to three tiny tags: muted and unchanging, never the colour of \`needs\`. They truncate
   instead of wrapping, and the row does not exist at all when a card has none. */
.hb-card-tags { display: flex; flex: none; gap: 4px; margin: 0; padding: 0; list-style: none; max-width: 45%; }
.hb-card-tag, :is(.hb-blocks, .hb-tag) li.hb-card-tag {
  min-width: 0;
  padding: 1px 6px;
  border: 1px solid var(--hb-line);
  border-radius: 999px;
  background: var(--hb-well);
  color: var(--hb-muted);
  font-size: calc(10 * var(--hb-px, 1px));
  font-weight: 500;
  line-height: calc(14 * var(--hb-px, 1px));
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.hb-card-band { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; }
.hb-card-ring-wrap { flex: 0 0 auto; min-width: 64px; max-width: 100%; display: flex; flex-direction: column; align-items: center; }
.hb-card-ring { flex: none; }
.hb-card-ring-caption { margin: 0; text-align: center; white-space: normal; overflow-wrap: break-word; word-break: keep-all; max-width: 100%; hyphens: none; font-size: calc(11 * var(--hb-px, 1px)); line-height: calc(14 * var(--hb-px, 1px)); font-weight: 600; color: var(--hb-ink-2); }
/* The stage word is ONE caption line under the ring (11px, whole). It may be as wide as the card's content; only a label
   with spaces may wrap, and only at the spaces. Never truncated, abbreviated, ellipsised or broken inside a word. */
.hb-card-ring-wrap-sm { min-width: 52px; margin-right: 12px; /* the 12px the small ring gives up stay as margin */ }

.hb-card-metrics { flex: 1 1 120px; min-width: 0; margin: 0; display: flex; flex-direction: column; gap: 3px; }
.hb-card-metric { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; font-size: calc(12 * var(--hb-px, 1px)); line-height: calc(16 * var(--hb-px, 1px)); }
.hb-card-metric dt { color: var(--hb-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hb-card-metric dd { margin: 0; display: flex; align-items: center; gap: 6px; font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap; }
.hb-card-spark { flex: none; width: 64px; height: 20px; overflow: visible; }
.hb-card-spark path { fill: none; stroke: var(--hb-accent); stroke-width: 1.5; opacity: 0.75; vector-effect: non-scaling-stroke; }

/* :is(.hb-blocks, .hb-tag) p.x outranks the Desktop rule font-size: inherit on every p, li, blockquote and pre
   in a reply (0,2,0), so a block keeps its own paragraph size there; .x alone still draws it anywhere else. */
.hb-card-needs, :is(.hb-blocks, .hb-tag) p.hb-card-needs { display: flex; align-items: center; gap: 7px; margin: 0; font-size: calc(12 * var(--hb-px, 1px)); line-height: calc(16 * var(--hb-px, 1px)); }
.hb-card-dot { flex: none; width: 7px; height: 7px; border-radius: 999px; background: currentColor; }

.hb-card-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 2px; }
.hb-card-fresh { font-size: calc(10.5 * var(--hb-px, 1px)); color: var(--hb-muted); }
/* A stale card's figures are old: the freshness line dims and a plain word says so (never colour alone). */
.hb-card-fresh-dim { opacity: 0.65; }
.hb-card-stale {
  flex: none;
  padding: 0 6px;
  border: 1px solid var(--hb-line);
  border-radius: 999px;
  color: var(--hb-muted);
  font-size: calc(10 * var(--hb-px, 1px));
  font-weight: 600;
  line-height: calc(15 * var(--hb-px, 1px));
  letter-spacing: 0.02em;
}
.hb-card-acts { display: flex; align-items: center; gap: 8px; margin-left: auto; flex: none; }
.hb-card-action {
  flex: none;
  padding: 3px 9px;
  border: 1px solid var(--hb-line);
  border-radius: 8px;
  background: transparent;
  color: var(--hb-accent-ink);
  font: inherit;
  font-size: calc(11.5 * var(--hb-px, 1px));
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
}
.hb-card-action:hover { background: var(--hb-accent-soft); }
.hb-card-action:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: 2px; }

/* A card's second action is the quieter one: a plain text link, no border, no fill. */
.hb-card-secondary {
  flex: none;
  padding: 0;
  border: 0;
  background: none;
  color: var(--hb-muted);
  font: inherit;
  font-size: calc(11 * var(--hb-px, 1px));
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 2px;
  cursor: pointer;
}
.hb-card-secondary:hover { color: var(--hb-accent-ink); }
.hb-card-secondary:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: 2px; border-radius: 4px; }

/* Compact boards retighten the card's own rhythm (the padding already follows the density tokens). */
.hb-blocks[data-density="compact"] .hb-cards > .hb-card { gap: 6px; }
.hb-blocks[data-density="compact"] .hb-card-metrics { gap: 2px; }

.hb-tone-good { color: var(--hb-good); }
.hb-tone-warn { color: var(--hb-warn); }
.hb-tone-bad { color: var(--hb-warn); }
.hb-tone-neutral { color: var(--hb-muted); }

@media (prefers-reduced-motion: reduce) {
  .hb-card-action { transition: none; }
}


/* Card facts: owner \xB7 milestone \xB7 trend \xB7 budget \xB7 ARR (only the ones set). */
.hb-card-facts { display: flex; flex-wrap: wrap; gap: 10px 16px; margin: 8px 0 0; padding: 8px 0 0; border-top: 1px dashed var(--hb-line); }
.hb-card-facts > div { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.hb-card-facts dt { font-size: calc(9.5 * var(--hb-px, 1px)); text-transform: uppercase; letter-spacing: 0.05em; color: var(--hb-muted); }
.hb-card-facts dd { margin: 0; font-size: calc(12 * var(--hb-px, 1px)); font-weight: 600; color: var(--hb-ink); }

/* Keep headers and actions inside cards in narrow containers. */
.hb-card-foot { flex-wrap: wrap; }
.hb-card-acts { flex: 0 1 auto; min-width: 0; max-width: 100%; flex-wrap: wrap; }
.hb-card-action, .hb-card-secondary {
  max-width: 100%;
  min-width: 0;
  white-space: normal;
  overflow-wrap: anywhere;
}
.hb-card-head { flex-wrap: wrap; }
.hb-card-titles { flex: 1 1 120px; }

/* A card with details: a tap on its body opens them (its buttons and links keep their own), the \u24D8 ends its head row, and
   the open details take a row of their own right after it, the notch under the \u24D8 (ItemPeek.tsx). */
.hb-card-open { cursor: pointer; }
.hb-card-head > .hb-info-mark { margin: -1px -4px -1px 0; }
.hb-cards > .hb-info-peek-at > .hb-info-peek { grid-column: 1 / -1; margin-top: 0; }
`;var gw=`/* Tasks: work-order / action-item cards. */
.hb-tasks { margin: 0; padding: 14px 16px 10px; }
.hb-task-list { list-style: none; margin: 8px 0 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }
.hb-task-hit { display: flex; gap: 10px; align-items: flex-start; width: 100%; text-align: left; background: none; border: 0; padding: 6px 8px; border-radius: 10px; font: inherit; color: inherit; }
button.hb-task-hit { cursor: pointer; }
button.hb-task-hit:hover { background: var(--hb-well); }
.hb-task-box { flex: none; width: 18px; text-align: center; font-size: calc(13 * var(--hb-px, 1px)); font-weight: 700; line-height: calc(20 * var(--hb-px, 1px)); }
.hb-task-text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.hb-task-title { font-size: calc(13.5 * var(--hb-px, 1px)); font-weight: 600; line-height: calc(19 * var(--hb-px, 1px)); }
.hb-task-done { text-decoration: line-through; color: var(--hb-muted); }
.hb-task-meta { display: flex; flex-wrap: wrap; gap: 8px; font-size: calc(11 * var(--hb-px, 1px)); color: var(--hb-muted); }
.hb-task-owner { color: var(--hb-ink-2); }
.hb-task-prio { text-transform: uppercase; letter-spacing: 0.03em; font-weight: 700; font-size: calc(10 * var(--hb-px, 1px)); }
.hb-task-note { font-size: calc(11.5 * var(--hb-px, 1px)); color: var(--hb-ink-2); }
/* A task with details: the \u24D8 ends its row, level with the title; the open details take a line of their own under it,
   the notch under the \u24D8. A task without \`run\` opens them on a tap anywhere. */
.hb-task-has { display: flex; flex-wrap: wrap; align-items: flex-start; }
.hb-task-has > .hb-task-hit { flex: 1 1 0; width: auto; min-width: 0; }
.hb-task-has > .hb-info-mark { margin: 4px 8px 0 0; }
.hb-task-has > .hb-info-peek { flex: 1 0 100%; margin: 4px 0 8px; }
.hb-task-open { cursor: pointer; }
.hb-task-open:hover { background: var(--hb-well); }
`;var xw=`/* Result: a delivered result card. */
.hb-result { margin: 0; padding: 14px 16px 12px; border: 1px solid var(--hb-line); border-radius: 14px; background: var(--hb-card); }
.hb-result-title { font-size: calc(14 * var(--hb-px, 1px)); font-weight: 650; margin-bottom: 6px; }
/* :is(.hb-blocks, .hb-tag) p.x outranks the Desktop rule font-size: inherit on every p, li, blockquote and pre
   in a reply (0,2,0), so a block keeps its own paragraph size there; .x alone still draws it anywhere else. */
.hb-result-body, :is(.hb-blocks, .hb-tag) p.hb-result-body { margin: 0; font-size: calc(13.5 * var(--hb-px, 1px)); line-height: 1.5; color: var(--hb-ink); white-space: pre-wrap; }
.hb-result-sources { margin: 10px 0 0; padding: 0 0 0 16px; font-size: calc(11.5 * var(--hb-px, 1px)); color: var(--hb-muted); }
.hb-result-sources a { color: var(--hb-accent-ink); }
.hb-result-model { margin-top: 8px; font-size: calc(10.5 * var(--hb-px, 1px)); color: var(--hb-muted); }
`;var yw=`/* Suggestions: proposed changes to accept or skip. */
.hb-suggestions { margin: 0; padding: 14px 16px 10px; }
.hb-sug-list { list-style: none; margin: 8px 0 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.hb-sug { display: flex; flex-direction: column; gap: 3px; padding: 9px 11px; border: 1px solid var(--hb-line); border-radius: 10px; background: var(--hb-card); }
.hb-sug-text { font-size: calc(13.5 * var(--hb-px, 1px)); font-weight: 600; }
.hb-sug-reason { font-size: calc(12 * var(--hb-px, 1px)); color: var(--hb-muted); }
.hb-sug-actions { display: flex; gap: 8px; margin-top: 4px; }
.hb-sug-btn { padding: 3px 11px; border-radius: 8px; font: inherit; font-size: calc(12 * var(--hb-px, 1px)); font-weight: 600; cursor: pointer; border: 1px solid var(--hb-line); background: transparent; }
.hb-sug-accept { color: var(--hb-good); border-color: color-mix(in srgb, var(--hb-good) 45%, transparent); }
.hb-sug-accept:hover { background: color-mix(in srgb, var(--hb-good) 12%, transparent); }
.hb-sug-skip { color: var(--hb-muted); }
.hb-sug-skip:hover { background: var(--hb-well); }
.hb-sug-btn:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: 2px; }
`;var vw=`/* Timeline */
.hb-timeline { display: flex; flex-direction: column; gap: 14px; }
.hb-timeline-group { display: flex; flex-direction: column; }
.hb-timeline-group > .hb-chip { margin-bottom: 10px; }
.hb-stop { display: grid; grid-template-columns: 46px 22px 1fr; column-gap: 8px; }
.hb-stop-time {
  padding-top: 2px;
  text-align: right;
  font-size: calc(12.5 * var(--hb-px, 1px));
  font-weight: 600;
  color: var(--hb-muted);
  font-variant-numeric: tabular-nums;
}
.hb-stop-rail { display: flex; flex-direction: column; align-items: center; }
.hb-stop-dot {
  display: grid;
  place-items: center;
  flex: none;
  width: 22px;
  height: 22px;
  border-radius: 999px;
  background: var(--hb-accent-soft);
  color: var(--hb-accent-ink);
}
.hb-stop-pip { width: 6px; height: 6px; border-radius: 999px; background: var(--hb-accent); }
.hb-stop-line { flex: 1; width: 1px; margin: 4px 0; background: var(--hb-line); }
.hb-stop-body { min-width: 0; }
.hb-stop-body-gap { padding-bottom: 14px; }
.hb-stop-title { font-size: calc(14.5 * var(--hb-px, 1px)); line-height: calc(21 * var(--hb-px, 1px)); font-weight: 600; }
.hb-stop-place {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 1px;
  font-size: calc(12.5 * var(--hb-px, 1px));
  color: var(--hb-muted);
}
.hb-stop-note { margin-top: 3px; font-size: calc(13 * var(--hb-px, 1px)); line-height: calc(18 * var(--hb-px, 1px)); color: var(--hb-ink-2); }
/* A stop with details: the \u24D8 sits after the title, a tap anywhere on the stop opens them, and the open details sit
   under the stop, in line with the rail. */
.hb-stop-open { cursor: pointer; }
.hb-stop-title .hb-info-mark { margin-inline-start: 6px; margin-block: -2px; }
.hb-timeline-group > .hb-info-peek { margin: 0 0 14px 54px; }
`;var ww=`/* Containers. A row's small cards (stats, badges) end at the same height; a tall block never sits in a row
   (layout/read.ts draws that row as a stack). */
.hb-row { display: flex; flex-wrap: wrap; align-items: stretch; gap: 8px; }
.hb-row-cell { flex: 1 1 140px; min-width: 0; display: flex; flex-direction: column; }
.hb-row-cell > * { flex: 1; }
/* A block placed inside a row cell: the wrapper takes the flex:1 above and the block fills it, ending at the same
   height it would have sitting there directly. */
.hb-row-cell > .hb-place > * { height: 100%; }
/* Grid: each cell keeps its block's own height, top-aligned in its row. */
.hb-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; align-items: start; }
.hb-grid-cell { min-width: 0; display: flex; flex-direction: column; }
.hb-row-cell-own { flex: none; align-self: center; }
.hb-section { display: flex; flex-direction: column; gap: 8px; }
.hb-section-body { display: flex; flex-direction: column; gap: 10px; }
.hb-section .hb-card { background: var(--hb-well); border-color: transparent; }
.hb-section-toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.hb-section-toggle .hb-card-title { flex: 1; min-width: 0; }
.hb-chevron { flex: none; color: var(--hb-muted); transition: transform 0.2s var(--hb-ease-out); }
.hb-chevron-open { transform: rotate(90deg); }
/* Tabs: underlined tab buttons in a bar that scrolls sideways when they don't fit, above one panel of blocks. */
.hb-tabs { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.hb-tab-bar {
  display: flex;
  gap: 2px;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
  border-bottom: 1px solid var(--hb-line);
}
.hb-tab-bar::-webkit-scrollbar { display: none; }
.hb-tab {
  flex: none;
  margin-bottom: -1px;
  padding: 7px 12px 8px;
  border: 0;
  border-bottom: 2px solid transparent;
  border-radius: 8px 8px 0 0;
  background: none;
  color: var(--hb-muted);
  font: inherit;
  font-size: calc(13.5 * var(--hb-px, 1px));
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: color 0.15s, border-color 0.15s, background 0.15s;
}
.hb-tab:hover { color: var(--hb-ink-2); background: var(--hb-well); }
.hb-tab-on, .hb-tab-on:hover { color: var(--hb-accent-ink); border-bottom-color: var(--hb-accent); background: none; }
.hb-tab:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: -2px; }
.hb-tab-badge { display: inline-block; min-width: 18px; margin-left: 6px; padding: 0 5px; border-radius: 99px;
  background: var(--hb-well); color: var(--hb-ink-2); font-size: calc(11 * var(--hb-px, 1px)); line-height: calc(18 * var(--hb-px, 1px)); text-align: center;
  font-variant-numeric: tabular-nums; vertical-align: 1px; }
.hb-tab-on .hb-tab-badge { background: var(--hb-accent); color: var(--hb-on-accent); }
.hb-tab-panel { display: flex; flex-direction: column; gap: 10px; min-width: 0; }

/* Columns: dashboards side by side, each block at its own height (a short card beside a tall one stays short). */
.hb-columns { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(380px, 100%), 1fr)); gap: 10px; align-items: start; }
.hb-column { min-width: 0; display: flex; flex-direction: column; gap: 10px; }
/* Beside other blocks a table's card fills its column or cell (on its own it hugs its columns); a place around it
   changes nothing about that. */
:is(.hb-column, .hb-grid-cell) > .hb-table-card,
:is(.hb-column, .hb-grid-cell) > .hb-place > .hb-table-card { width: auto; }
`;var kw=`/* Charts are drawn at their real width and fill their place inside a layout block (a column, a cell, a tab). At the
   top of a reply, placed or not, they stop at 720px; a long line (60+ points) takes the board's full width. */
.hb-chart { margin: 0; padding: 14px 16px 10px; }
.hb-blocks > .hb-chart:not(.hb-chart-wide),
.hb-blocks > .hb-place > .hb-chart:not(.hb-chart-wide),
.hb-blocks > .hb-slot > .hb-chart:not(.hb-chart-wide),
.hb-blocks > .hb-slot > .hb-place > .hb-chart:not(.hb-chart-wide) { max-width: 720px; }
.hb-chart-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.hb-chart-title {
  display: block;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: calc(13 * var(--hb-px, 1px));
  font-weight: 600;
  color: var(--hb-muted);
}
.hb-chart-figure { display: flex; align-items: baseline; gap: 8px; margin-top: 2px; min-width: 0; }
.hb-chart-big {
  font-size: calc(28 * var(--hb-px, 1px));
  line-height: 1.15;
  font-weight: 800;
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
}
.hb-chart-at {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: calc(12 * var(--hb-px, 1px));
  color: var(--hb-muted);
  font-variant-numeric: tabular-nums;
}
.hb-chart-other { margin-left: 8px; }
.hb-chart-plot { position: relative; margin-top: 8px; }
.hb-chart-svg { display: block; width: 100%; overflow: visible; touch-action: pan-y; user-select: none; }
.hb-chart-svg:focus-visible, .hb-pie-svg:focus-visible, .hb-hbar-grid:focus-visible {
  outline: 2px solid var(--hb-accent);
  outline-offset: 4px;
  border-radius: 4px;
}
.hb-chart-source { margin-top: 2px; text-align: right; font-size: calc(11 * var(--hb-px, 1px)); color: var(--hb-muted); }
.hb-chart-caveat { margin-top: 6px; font-size: calc(11 * var(--hb-px, 1px)); line-height: 1.35; color: var(--hb-muted); overflow-wrap: anywhere; }
.hb-chart-axis-note { margin-top: 4px; font-size: calc(11 * var(--hb-px, 1px)); color: var(--hb-muted); }

/* Marks and text inside the drawings */
.hb-chart-axis, .hb-chart-tick { font-size: calc(11 * var(--hb-px, 1px)); fill: var(--hb-muted); font-variant-numeric: tabular-nums; }
.hb-chart-value { font-size: calc(11.5 * var(--hb-px, 1px)); font-weight: 500; fill: var(--hb-ink-2); font-variant-numeric: tabular-nums; }
.hb-chart-end { font-size: calc(11.5 * var(--hb-px, 1px)); font-weight: 600; fill: var(--hb-ink); font-variant-numeric: tabular-nums; }
/* Text drawn over lines (a change line's Start label): a rim of the page's colour behind the letters. */
.hb-chart-halo { paint-order: stroke; stroke: var(--hb-surface); stroke-width: 3px; stroke-linejoin: round; }
.hb-chart-rule { stroke: var(--hb-line); }
.hb-chart-rule-strong { stroke: var(--hb-line-strong); }
/* A waterfall's connector: the balance carried across to the next bar. A guide, so the gridline's colour, not the
   darker one an axis takes. */
.hb-waterfall-link { stroke: var(--hb-line); stroke-width: 1; }
.hb-chart-dot { stroke: var(--hb-surface); stroke-width: 2; }
/* Where a column has no value: a tick on the baseline in the no-data colour, so an unknown is not read as a zero. */
.hb-chart-gap { fill: var(--hb-well); }
/* A range's band: its series colour, soft, with the line colour as its edge. */
.hb-chart-band { fill-opacity: 0.2; stroke: var(--hb-line-strong); stroke-width: 1.25; }
.hb-chart-svg g, .hb-hbar-bar { transition: opacity 0.15s var(--hb-ease-out); }
.hb-chart-draw { animation: hb-chart-draw 1.2s var(--hb-ease-out) forwards; }
@keyframes hb-chart-draw { to { stroke-dashoffset: 0; } }

/* The hover card (ChartTip) */
.hb-tip {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 5;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 120px;
  padding: 8px 10px;
  border: 1px solid var(--hb-line);
  border-radius: 8px;
  background: var(--hb-surface);
  box-shadow: var(--hb-shadow);
  color: var(--hb-ink);
  font-size: calc(12.5 * var(--hb-px, 1px));
  line-height: 1.35;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  transition: opacity 120ms var(--hb-ease-out);
}
.hb-tip-on { opacity: 1; }
.hb-tip-title, .hb-tip-note { font-size: calc(11.5 * var(--hb-px, 1px)); color: var(--hb-muted); }
.hb-tip-row { display: flex; align-items: center; gap: 8px; }
.hb-tip-row i { flex: none; width: 8px; height: 8px; border-radius: 2px; }
.hb-tip-name { flex: 1; color: var(--hb-ink-2); }
.hb-tip-value { margin-left: 12px; font-weight: 600; }
/* A point with details says so, and the chart shows a hand over it: "Tap" on a touch screen, "Click" with a mouse. */
.hb-tip-more { margin-top: 2px; padding-top: 5px; border-top: 1px solid var(--hb-line); font-size: calc(11.5 * var(--hb-px, 1px)); font-weight: 600;
  color: var(--hb-accent-ink); }
.hb-tip-click { display: none; }
@media (hover: hover) and (pointer: fine) {
  .hb-tip-tap { display: none; }
  .hb-tip-click { display: inline; }
}
.hb-chart:has(.hb-tip-on .hb-tip-more) { cursor: pointer; }

@media (prefers-reduced-motion: reduce) {
  .hb-chart-draw { animation: none; stroke-dashoffset: 0; }
  .hb-tip, .hb-chart-svg g, .hb-hbar-bar, .hb-slice, .hb-pie-legend tr { transition: none; }
}

.hb-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 12px;
  margin-top: 6px;
  font-size: calc(12 * var(--hb-px, 1px));
  line-height: calc(16 * var(--hb-px, 1px));
  color: var(--hb-muted);
}
.hb-legend-item { display: inline-flex; align-items: center; gap: 6px; }
.hb-legend-dot { flex: none; width: 10px; height: 10px; border-radius: 999px; }
.hb-legend-value { color: var(--hb-ink-2); font-variant-numeric: tabular-nums; }

/* Pie and donut: the legend sits beside the drawing from 440px wide, below it when narrower. It stops at 420px so
   amounts stay near their names when the donut fills a wide section. */
.hb-pie { container-type: inline-size; }
.hb-pie-body { position: relative; display: flex; flex-direction: column; gap: 14px; margin-top: 10px; }
@container (min-width: 440px) {
  .hb-pie-body { flex-direction: row; align-items: center; gap: 20px; }
  .hb-pie-body .hb-pie-svg { margin: 0; }
}
.hb-pie-svg { display: block; flex: none; margin: 0 auto; user-select: none; }
.hb-pie-total { font-size: calc(17 * var(--hb-px, 1px)); font-weight: 650; fill: var(--hb-ink); font-variant-numeric: tabular-nums; }
.hb-slice { cursor: pointer; stroke: var(--hb-surface); stroke-width: 2; stroke-linejoin: round; transition: opacity 0.15s var(--hb-ease-out); }
.hb-pie-legend { flex: 1; min-width: 0; max-width: 420px; border-collapse: collapse; font-size: calc(13 * var(--hb-px, 1px)); line-height: calc(18 * var(--hb-px, 1px)); font-variant-numeric: tabular-nums; }
.hb-pie-legend tr { cursor: pointer; transition: opacity 0.15s var(--hb-ease-out); }
.hb-pie-legend td { font-size: calc(13 * var(--hb-px, 1px)); padding: 3px 12px 3px 0; vertical-align: top; }
.hb-pie-legend td:last-child { padding-right: 0; }
.hb-pie-swatch { width: 10px; }
.hb-pie-swatch i { display: block; width: 10px; height: 10px; margin-top: 4px; border-radius: 3px; }
.hb-pie-name { width: 100%; color: var(--hb-ink-2); overflow-wrap: anywhere; }
.hb-pie-value { text-align: right; font-weight: 600; white-space: nowrap; }
.hb-pie-share { text-align: right; color: var(--hb-muted); white-space: nowrap; }

/* Horizontal bars: label | bar | value on each row. */
.hb-hbar-box { position: relative; margin: 10px 0 4px; }
.hb-hbar-grid {
  display: grid;
  grid-template-columns: fit-content(40%) minmax(0, 1fr) max-content;
  gap: 8px 12px;
  align-items: center;
  font-size: calc(13 * var(--hb-px, 1px));
}
.hb-hbar-label { min-width: 64px; line-height: calc(17 * var(--hb-px, 1px)); color: var(--hb-ink-2); }
.hb-hbar-tracks, .hb-hbar-values { display: flex; flex-direction: column; gap: 4px; }
/* A bar is as tall as the line of its value, so the two stay level when the type grows with the chat. */
.hb-hbar-track { position: relative; height: calc(14 * var(--hb-px, 1px)); }
.hb-hbar-zero { position: absolute; top: -4px; bottom: -4px; width: 1px; background: var(--hb-line-strong); }
.hb-hbar-bar { position: absolute; top: 0; bottom: 0; border-radius: 3px; }
.hb-hbar-value { line-height: calc(14 * var(--hb-px, 1px)); text-align: right; font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap; }
.hb-hbar-many .hb-hbar-track { height: calc(12 * var(--hb-px, 1px)); }
.hb-hbar-many .hb-hbar-value { font-size: calc(12 * var(--hb-px, 1px)); line-height: calc(12 * var(--hb-px, 1px)); }
.hb-hbar-up { color: var(--hb-good); }
.hb-hbar-down { color: var(--hb-warn); }

/* The drill-down detail (ChartDetail.tsx): one datum, focused, over the whole window \u2014 the same scrim, the same
   z and appear as the photo strip's full-size view. It mounts BESIDE the chart figure, never inside the card: a
   card that transforms or contains its own box \u2014 every entrance animation does, and Chrome measures a fixed
   descendant then resolving to that box, not the window (probed on Chrome 157; the container-type the pie already
   carries alone does NOT contain fixed) \u2014 would shrink an inside-mounted overlay to the card. Out of flow, the
   sibling mount costs the board's widths nothing \u2014 Chrome measures exactly that (tests/test_chart_drilldown_overlay.py). */
.hb-chart-detail {
  position: fixed;
  inset: 0;
  z-index: 2147483000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px;
  background: rgba(0, 0, 0, 0.82);
  animation: hb-appear 0.18s ease-out;
}
/* Gate its own entrance AFTER the rule that declares it, so the cascade actually settles it: with reduced
   motion the scrim rests at the window's true corner (Chrome measures the -4px the animation starts at). */
@media (prefers-reduced-motion: reduce) {
  .hb-chart-detail { animation: none; }
}
.hb-chart-detail-card {
  box-sizing: border-box;
  width: min(440px, 100%);
  max-height: 100%;  /* long details scroll inside the card, within the window, never off-screen */
  overflow: auto;
  overscroll-behavior: contain;
  padding: 20px 22px 18px;
  border-radius: 16px;
  background: var(--hb-surface);
  box-shadow: var(--hb-shadow);
  color: var(--hb-ink);
}
.hb-chart-detail-where { font-size: calc(11.5 * var(--hb-px, 1px)); font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; color: var(--hb-muted); }
.hb-chart-detail-title { margin-top: 2px; font-size: calc(24 * var(--hb-px, 1px)); line-height: 1.15; font-weight: 800; letter-spacing: -0.02em; overflow-wrap: anywhere; }
/* A point's details (point_info), drawn with the board's blocks under the values. */
.hb-chart-detail-info { display: flex; flex-direction: column; gap: 12px; min-width: 0; margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--hb-line); }
.hb-chart-detail-ask { margin-top: 14px; }
.hb-detail-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--hb-line);
  font-size: calc(14 * var(--hb-px, 1px));
  font-variant-numeric: tabular-nums;
}
.hb-detail-row i { flex: none; width: 10px; height: 10px; border-radius: 3px; }
.hb-detail-name { flex: 1; min-width: 0; color: var(--hb-ink-2); overflow-wrap: anywhere; }
.hb-detail-value { font-weight: 700; text-align: right; overflow-wrap: anywhere; }
.hb-detail-note { margin-top: 10px; font-size: calc(12.5 * var(--hb-px, 1px)); color: var(--hb-muted); }
.hb-detail-source { margin-top: 12px; padding-top: 8px; border-top: 1px solid var(--hb-line); font-size: calc(11.5 * var(--hb-px, 1px)); text-align: right; color: var(--hb-muted); }

/* The dialog's close control, riding in its corner over the scrim \u2014 the same shape the photo strip and the
   host's own full-size layers use (the class is shared so one rule styles every corner close). */
.hb-overlay-close {
  position: absolute;
  top: 14px;
  right: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 9px;
  background: rgba(0, 0, 0, 0.45);
  color: #fff;
  cursor: pointer;
}
.hb-overlay-close:hover { background: rgba(0, 0, 0, 0.65); }

/* The stats kinds (gauge, bullet, funnel, pareto, radar, control, bubble, box, treemap \u2014 StatFrame.tsx): every one is a
   single svg drawn at the card's measured width, so nothing here scales text or shapes; type is 11px and up. */
.hb-stat .hb-chart-plot { margin-top: 10px; }
.hb-gauge-big { font-weight: 800; letter-spacing: -0.03em; fill: var(--hb-ink); font-variant-numeric: tabular-nums; }
.hb-gauge-sub { font-size: calc(12 * var(--hb-px, 1px)); fill: var(--hb-muted); }
.hb-funnel-label, .hb-bullet-label { fill: var(--hb-ink-2); font-size: calc(12 * var(--hb-px, 1px)); }
.hb-funnel-value { font-size: calc(12 * var(--hb-px, 1px)); font-weight: 650; font-variant-numeric: tabular-nums; }
.hb-funnel-conv { font-variant-numeric: tabular-nums; }
.hb-bullet-num { font-size: calc(12 * var(--hb-px, 1px)); }
.hb-radar-name { fill: var(--hb-ink-2); font-size: calc(12 * var(--hb-px, 1px)); }
.hb-bubble-name { fill: var(--hb-ink-2); font-size: calc(11.5 * var(--hb-px, 1px)); }
.hb-treemap-label { font-size: calc(12.5 * var(--hb-px, 1px)); font-weight: 650; fill: var(--hb-ink); pointer-events: none; }
.hb-treemap-value { font-size: calc(12 * var(--hb-px, 1px)); fill: var(--hb-ink-2); font-variant-numeric: tabular-nums; pointer-events: none; }
.hb-treemap-tile { cursor: pointer; }
.hb-pareto-bar, .hb-box-box { transition: opacity 0.15s var(--hb-ease-out); }
`;var Sw=`/* Photos */
.hb-photos { margin: 0; display: flex; flex-direction: column; gap: 8px; }
.hb-photo-strip {
  display: flex;
  gap: 10px;
  overflow-x: auto;
  overflow-y: hidden;
  padding-bottom: 6px;
  scroll-snap-type: x mandatory;
  scrollbar-width: thin;
}
.hb-photo {
  position: relative;
  flex: 0 0 220px;
  min-width: 0;
  height: auto;
  margin: 0;
  overflow: hidden;
  border: 1px solid var(--hb-line);
  border-radius: 14px;
  background: var(--hb-card);
  color: inherit;
  font: inherit;
  scroll-snap-align: start;
}
.hb-photo-open {
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: stretch;
  width: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: zoom-in;
}
.hb-photo-open:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: -2px; }
.hb-photo-download {
  position: absolute;
  right: 8px;
  bottom: 8px;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
  font: inherit;
  font-size: calc(16 * var(--hb-px, 1px));
  line-height: 1;
  text-decoration: none;
  opacity: 0;
  transition: opacity 0.12s var(--hb-ease-out);
}
.hb-photo:hover .hb-photo-download,
.hb-photo:focus-within .hb-photo-download { opacity: 1; }
.hb-photo-label {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  flex: 1;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: zoom-in;
}
.hb-photo-label:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: 2px; }
.hb-photo-download:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: 2px; }
@media (hover: none) { .hb-photo-download { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .hb-photo-download { transition: none; } }
/* Four or more pictures read better as a grid: same cards and tokens, no sideways scroll. No model-written field. */
.hb-photos-grid .hb-photo-strip { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); overflow: visible; }
.hb-photos-grid .hb-photo { flex: initial; width: auto; }
/* In the full gallery the control sits on the right of the caption row, centred with it; the strip keeps it on the image. */
.hb-photos-grid .hb-photo-text { flex-direction: row; align-items: center; gap: 8px; }
.hb-photos-grid .hb-photo-download { position: static; flex: 0 0 28px; opacity: 1; }
@media (max-width: 520px) { .hb-photos-grid .hb-photo-strip { grid-template-columns: 1fr; } }
.hb-photo img { display: block; width: 100%; height: 150px; object-fit: cover; background: var(--hb-well); }
/* In the gallery each photo keeps the shape of a photo: the width sets the height, so a wide window adds columns. */
.hb-photos-grid .hb-photo img { height: auto; aspect-ratio: 4 / 3; }
.hb-photo-text { display: flex; flex-direction: column; gap: 2px; padding: 8px 10px 10px; }
.hb-photo-caption {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-size: calc(13 * var(--hb-px, 1px));
  line-height: calc(17 * var(--hb-px, 1px));
  font-weight: 600;
}
.hb-photo-source { font-size: calc(11.5 * var(--hb-px, 1px)); color: var(--hb-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hb-photo-overlay {
  position: fixed;
  inset: 0;
  z-index: 2147483000;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 32px;
  background: rgba(0, 0, 0, 0.82);
  cursor: zoom-out;
  animation: hb-appear 0.18s var(--hb-ease-out);
}
.hb-photo-overlay img { margin: 0; max-width: 100%; max-height: calc(100% - 48px); border-radius: 10px; object-fit: contain; }
.hb-photo-overlay-text { max-width: 720px; text-align: center; font-size: calc(14 * var(--hb-px, 1px)); color: rgba(255, 255, 255, 0.92); }
.hb-photo-overlay-text span { color: rgba(255, 255, 255, 0.6); }
/* A photo with details: the \u24D8 rides its top-right corner on a frosted dot (it lies over the picture; the download
   control keeps the bottom-right). In a sideways strip the open details take the one place after it; in the grid
   they are a row right after the photo's own row (spanning every column, the photo's row filled first), so on a
   phone, where the grid is one column, they open under the photo tapped. */
.hb-photo-info > .hb-info-mark { position: absolute; top: 8px; right: 8px; z-index: 1; }
.hb-photo-info > .hb-info-mark:not([aria-expanded="true"]) { color: #fff; background: rgba(12, 8, 24, 0.42); backdrop-filter: blur(6px); }
.hb-photos .hb-info-peeks > .hb-info-peek-at > .hb-info-peek { margin-top: 0; }
.hb-photos-grid .hb-photo-strip:has(> .hb-info-peek-at) { grid-auto-flow: row dense; }
.hb-photos-grid .hb-photo-strip > .hb-info-peek-at > .hb-info-peek { grid-column: 1 / -1; margin-top: 0; }
`;var Tw=`/* Tables */
/* A table keeps its natural width (columns close together); the card hugs it. It scrolls inside the card: sideways
   when wider than the chat, down past 520px with the header kept in view. */
.hb-table-card { width: fit-content; max-width: 100%; padding: 4px 0 0; overflow: hidden; }
.hb-table-caption { padding: 10px 16px 2px; }
/* A structured table puts its caption in a real caption element, which would take its size from the table and so
   from the Desktop rule that sets every table in a reply to the smaller tool size. It carries the grid size itself. */
.hb-table-structured .hb-table-caption { font-size: calc(13 * var(--hb-px, 1px)); }
.hb-table-scroll { max-height: 520px; overflow: auto; }
.hb-table {
  border-collapse: separate;
  border-spacing: 0;
  font-size: calc(13.5 * var(--hb-px, 1px));
  line-height: calc(20 * var(--hb-px, 1px));
  font-variant-numeric: tabular-nums;
}
/* With 3 or more columns, a narrow chat scrolls the table rather than squeezing every column. */
.hb-table-wide { min-width: 420px; }
/* The size sits on the cells, not only on the table: Desktop gives every <table> in a reply its own smaller
   tool size (redesign.css, .aui-md table), which cells would otherwise inherit. */
.hb-table th, .hb-table td {
  font-size: calc(13.5 * var(--hb-px, 1px));
  height: 36px;
  padding: 8px 12px;
  border: 0;
  border-bottom: 1px solid var(--hb-line);
  background: none;
  text-align: left;
  vertical-align: middle;
  white-space: nowrap;
}
/* The header stays in view as the rows scroll; it is painted like the card so rows don't show through. */
.hb-table th {
  position: sticky;
  top: 0;
  z-index: 1;
  height: 34px;
  padding: 0;
  border-bottom-color: var(--hb-line-strong);
  background: linear-gradient(var(--hb-card), var(--hb-card)), var(--hb-surface);
}
.hb-table th button {
  display: flex;
  align-items: center;
  gap: 4px;
  width: 100%;
  height: 34px;
  padding: 0 12px;
  border: 0;
  background: none;
  color: var(--hb-muted);
  font: inherit;
  font-size: calc(11.5 * var(--hb-px, 1px));
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  white-space: nowrap;
  cursor: pointer;
}
.hb-table th.hb-num button { justify-content: flex-end; }
.hb-table .hb-first, .hb-table th.hb-first button { padding-left: 16px; }
.hb-table td:last-child, .hb-table th:last-child button { padding-right: 16px; }
.hb-table tbody tr:last-child td { border-bottom: 0; }
.hb-table td.hb-first { font-weight: 600; }
.hb-table td.hb-num { text-align: right; }
.hb-table td.hb-wrap { min-width: 180px; white-space: normal; }
/* Sorting: a faint \u2195 on the header under the pointer, \u2191 or \u2193 on the sorted one. */
.hb-sort { opacity: 0; font-weight: 400; letter-spacing: 0; transition: opacity 0.12s var(--hb-ease-out); }
.hb-table th:hover .hb-sort, .hb-table th button:focus-visible .hb-sort { opacity: 0.6; }
.hb-table th.hb-sorted .hb-sort { opacity: 1; color: var(--hb-ink-2); }
/* The best row: an accent edge on its first cell and a chip; the best column: an accent line under its header. */
.hb-table tr.hb-best td.hb-first { box-shadow: inset 3px 0 0 var(--hb-accent); }
.hb-table th.hb-best-col { box-shadow: inset 0 -2px 0 var(--hb-accent); }
.hb-table .hb-chip { margin-left: 8px; vertical-align: 1px; padding: 0 7px; font-size: calc(11 * var(--hb-px, 1px)); line-height: calc(16 * var(--hb-px, 1px)); letter-spacing: 0; text-transform: none; }
.hb-table th .hb-chip { margin-left: 4px; }
/* Changes: green for a rise, orange for a fall, with a small bar growing from the middle. */
.hb-table td.hb-up { color: var(--hb-good); }
.hb-table td.hb-down { color: var(--hb-warn); }
.hb-mini { display: inline-block; position: relative; width: 56px; height: 8px; margin-right: 8px; vertical-align: 0; }
.hb-mini-zero { position: absolute; top: -3px; bottom: -3px; left: 50%; width: 1px; background: var(--hb-line-strong); }
.hb-mini-bar { position: absolute; top: 0; bottom: 0; border-radius: 2px; background: currentColor; }
.hb-table td.hb-table-empty { color: var(--hb-muted); font-weight: 400; text-align: center; }
@media (prefers-reduced-motion: reduce) { .hb-sort { transition: none; } }
.hb-section .hb-table-card { background: none; border: 0; }
/* Structured tables: typed columns, local filter, pages, aggregates and source chips. */
/* Wider than the chat (a phone), the table scrolls sideways inside its card instead of being cut off. */
.hb-table-structured .hb-table-x { overflow-x: auto; overflow-y: hidden; }
.hb-table-structured .hb-table-grid > tbody > tr > td.hb-wrap { overflow-wrap: anywhere; }
.hb-table-structured .hb-table-grid { width: 100%; border-collapse: collapse; font-size: calc(13 * var(--hb-px, 1px)); }
/* The cell size is set on the cells of the grid itself, not on every cell below the card: a plain table opened in
   the details of a row is still a plain table and keeps its 13.5. */
.hb-table-grid > :is(thead, tbody, tfoot) > tr > td { font-size: calc(13 * var(--hb-px, 1px)); }
.hb-table-structured th, .hb-table-structured td { padding: 7px 10px; border-bottom: 1px solid var(--hb-line); text-align: left; vertical-align: top; }
.hb-table-structured th { color: var(--hb-ink-2); font-size: calc(11.5 * var(--hb-px, 1px)); font-weight: 700; }
.hb-table-structured .hb-align-right { text-align: right; font-variant-numeric: tabular-nums; }
.hb-table-structured .hb-align-center { text-align: center; }
.hb-table-structured tfoot td { color: var(--hb-ink-2); font-weight: 600; border-top: 1px solid var(--hb-line-strong); }
.hb-table-aggregate-label { color: var(--hb-muted); font-size: calc(11 * var(--hb-px, 1px)); font-weight: 400; }
.hb-table-sources { display: flex; flex-wrap: wrap; gap: 3px 8px; }
.hb-table-sources a { color: var(--hb-accent-ink); text-decoration: underline; text-underline-offset: 2px; }
.hb-table-source-hint { margin-left: 4px; color: var(--hb-muted); }
.hb-table-bar { display: flex; align-items: center; gap: 6px; min-width: 90px; }
.hb-table-bar-fill { display: block; flex: 1 1 auto; height: 6px; border-radius: 999px; background: var(--hb-accent); }
.hb-table-bar-value { flex: none; font-variant-numeric: tabular-nums; }
.hb-table-tools { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding-top: 8px; }
.hb-table-tools input { min-width: 140px; max-width: 240px; padding: 5px 9px; border: 1px solid var(--hb-line-strong); border-radius: 8px; background: var(--hb-well); color: var(--hb-ink); font: inherit; font-size: calc(12 * var(--hb-px, 1px)); }
.hb-table-tools input:focus-visible, .hb-table-pages button:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: 2px; }
.hb-table-pages { display: flex; align-items: center; gap: 8px; color: var(--hb-muted); font-size: calc(11.5 * var(--hb-px, 1px)); }
.hb-table-pages button { min-width: 26px; min-height: 26px; border: 1px solid var(--hb-line-strong); border-radius: 8px; background: var(--hb-well); color: var(--hb-ink); cursor: pointer; }
.hb-table-pages button:disabled { opacity: 0.4; cursor: default; }
/* The interactive card hugs its table. Both rows below it fill the card without contributing a width of their
   own, so the search field, the send pill and the page buttons wrap INSIDE the hug: opting in costs the tick
   column, never the width of a control, and a narrow card grows taller instead of wider. Scoped to the card
   that asked for ticks, so a plain structured table keeps #41's geometry exactly. */
.hb-table-interactive .hb-table-tools { width: 0; min-width: 100%; }
.hb-table-interactive .hb-table-tools input { flex: 1 1 140px; min-width: 0; }
/* The tick column: one checkbox, vertically centred, with the full row still clickable through its label-free cell. */
.hb-table-structured .hb-pick { width: 1%; padding-right: 0; vertical-align: middle; }
.hb-table-structured .hb-pick input { width: 15px; height: 15px; margin: 0; cursor: pointer; accent-color: var(--hb-accent); }
.hb-table-structured .hb-pick input:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: 2px; }
.hb-table-send { flex: none; }
/* The word after a tap WRAPS: a card hugging a narrow table grows taller rather than ever cutting the recovery
   instructions off, and it costs no width because it is pinned to the card it was given. The region is always
   there (and always announced); empty, it takes no space at all. */
.hb-table-status { width: 0; min-width: 100%; color: var(--hb-ink-2); font-size: calc(12 * var(--hb-px, 1px)); line-height: calc(17 * var(--hb-px, 1px));
  white-space: normal; overflow-wrap: anywhere; }
.hb-table-status:not(:empty) { padding: 4px 16px 10px; }
/* A row with details: a tap on it opens them (not on its tick box or a link), in a row of their own under it. The
   first column stays in view while the table scrolls sideways, painted like the sticky header (the card's colour on
   the page's) so cells don't show through: the card's colour and a picked row's tint can both be see-through, and on
   a phone a tapped row stays hovered. Its header sits over the headers that slide under it. */
.hb-table-structured .hb-table-row-open { cursor: pointer; }
.hb-table-structured .hb-table-row-open:hover > td { background: var(--hb-well); }
.hb-table-structured .hb-table-sticky-first { position: sticky; left: 0; z-index: 1;
  background: linear-gradient(var(--hb-card), var(--hb-card)), var(--hb-surface); }
.hb-table-structured .hb-table-row-open:hover > td.hb-table-sticky-first {
  background: linear-gradient(var(--hb-well), var(--hb-well)), linear-gradient(var(--hb-card), var(--hb-card)), var(--hb-surface); }
.hb-table-structured th.hb-table-sticky-first { z-index: 2; }
.hb-table-structured .hb-table-sticky-first .hb-info-mark { margin-inline-start: 6px; margin-block: -2px; }
.hb-table-structured .hb-info-peek-row > td { padding: 0 8px 10px; border-bottom: 1px solid var(--hb-line); cursor: auto; }
/* While a row's details are open, the card fills the board (a narrow table's details get the board's width, not the
   table's) and is their size container: the details are as wide as the part of the table in view (100cqw) and stay put
   at its left edge while a wide table scrolls sideways. */
.hb-table-structured:has(.hb-info-peek-row) { width: 100%; container-type: inline-size; }
.hb-table-structured .hb-info-peek-row .hb-info-peek { margin-top: 4px; white-space: normal; position: sticky; left: 8px;
  box-sizing: border-box; width: calc(100cqw - 16px); }
`;var Nw=`/* List */
/* The list measures itself, so a narrow one (a phone, a side column) can drop what the words cannot spare. */
.hb-list { padding: 4px 0; overflow: hidden; container-type: inline-size; }
.hb-list-heading { padding: 8px 16px 2px; font-size: calc(13 * var(--hb-px, 1px)); font-weight: 700; color: var(--hb-muted); }
.hb-list-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 16px;
  border-top: 1px solid var(--hb-line);
  color: inherit;
  text-decoration: none;
}
.hb-list > .hb-list-row:first-child, .hb-list-heading + .hb-list-row { border-top: 0; }
.hb-list-link, .hb-list-open { cursor: pointer; transition: background 0.15s; }
.hb-list-link:hover, .hb-list-open:hover { background: var(--hb-well); }
/* A row with details: the \u24D8 closes the row at its right end. A row that sends or links keeps its own tap, so its \u24D8
   sits beside it: this wrapper draws the row line, and the button or link inside fills the rest. */
.hb-list-split { display: flex; align-items: center; border-top: 1px solid var(--hb-line); }
.hb-list > .hb-list-split:first-child, .hb-list-heading + .hb-list-split { border-top: 0; }
.hb-list-split > .hb-list-row { flex: 1 1 auto; min-width: 0; border-top: 0; padding-inline-end: 10px; }
.hb-list-split > .hb-info-mark { margin-inline-end: 16px; }
/* The open details sit under their row, inset like the row's own padding, the notch over the \u24D8. */
.hb-list > .hb-info-peek { margin: 4px 12px 10px; }
.hb-list-rank {
  flex: none;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 999px;
  background: var(--hb-accent-soft);
  color: var(--hb-accent-ink);
  font-size: calc(13 * var(--hb-px, 1px));
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.hb-list-photo { flex: none; width: 44px; height: 44px; border-radius: 12px; object-fit: cover; background: var(--hb-well); }
.hb-list-icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 12px;
  background: var(--hb-accent-soft);
  color: var(--hb-accent-ink);
}
.hb-list-initial {
  flex: none;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 999px;
  color: #fff;
  font-size: calc(15 * var(--hb-px, 1px));
  font-weight: 700;
}
.hb-list-body { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.hb-list-title { font-size: calc(14.5 * var(--hb-px, 1px)); line-height: calc(20 * var(--hb-px, 1px)); font-weight: 600; overflow-wrap: anywhere; }
.hb-list-subtitle {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-top: 1px;
  font-size: calc(13 * var(--hb-px, 1px));
  line-height: calc(18 * var(--hb-px, 1px));
  color: var(--hb-muted);
}
.hb-list-value { flex: none; font-size: calc(14 * var(--hb-px, 1px)); font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap; }
/* The bar and the value share one right-hand block, so every track starts at the same x. In a list with bars the value
   column has a fixed width; a list without bars keeps the value at its natural width, as before. */
.hb-list-tail { flex: none; display: flex; align-items: center; gap: 8px; }
.hb-list-bars .hb-list-value { width: 6.5rem; text-align: right; overflow: hidden; text-overflow: ellipsis; }
.hb-list-bar { flex: none; width: 64px; height: 6px; border-radius: 999px; background: var(--hb-accent-soft); overflow: hidden; }
/* A narrow list keeps the names readable: the bars go (the value says the same), the value takes its natural width
   and the row tightens, so a 320px phone row reads "Apollo Hospitals \xB7 +28.9%", not one letter a line. */
@container (max-width: 380px) {
  .hb-list-row { gap: 10px; }
  .hb-list-bars .hb-list-bar { display: none; }
  .hb-list-bars .hb-list-value { width: auto; }
}
.hb-list-bar-fill { display: block; height: 100%; border-radius: 999px; background: var(--hb-accent); }
.hb-list-chevron { flex: none; color: var(--hb-muted); }
.hb-section .hb-list { padding: 0; }

/* List rows that send a message when tapped */
.hb-list-button {
  width: 100%;
  margin: 0;
  border: 0;
  border-top: 1px solid var(--hb-line);
  background: none;
  font: inherit;
  text-align: left;
}
.hb-list-button:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: -2px; }
`;var Aw=`/* Heatmap */
.hb-heatmap { display: flex; flex-direction: column; gap: 8px; }
.hb-heat-grid { display: grid; gap: 4px; align-items: center; }
.hb-heat-col {
  overflow: hidden;
  text-align: center;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: calc(11 * var(--hb-px, 1px));
  font-weight: 600;
  color: var(--hb-muted);
}
.hb-heat-row {
  max-width: 96px;
  padding-right: 6px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: calc(12 * var(--hb-px, 1px));
  font-weight: 600;
}
.hb-heat-cell {
  display: grid;
  place-items: center;
  min-width: 0;
  height: 32px;
  margin: 0;
  padding: 0 2px;
  overflow: hidden;
  border: 0;
  border-radius: 8px;
  color: var(--hb-ink);
  font: inherit;
  font-size: calc(11.5 * var(--hb-px, 1px));
  font-weight: 600;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
}
.hb-heat-cell:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: 1px; }
.hb-heat-picked { font-size: calc(12.5 * var(--hb-px, 1px)); color: var(--hb-muted); font-variant-numeric: tabular-nums; }
.hb-heat-picked b { font-weight: 600; color: var(--hb-ink); }
`;var Cw=`/* Flash cards: a grid of cards, each turning over in 3D on a tap to a softly tinted answer. A card grows with its
   text: both faces sit in one grid cell, so the longer side sets its height, and the cards in a row share the row's. */
.hb-flip { display: flex; flex-direction: column; gap: 8px; }
/* At most --hb-flip-cols columns (set from the card count so the last row isn't a lone card), at least 200px each. */
.hb-flip-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(max(200px, calc((100% - (var(--hb-flip-cols, 4) - 1) * 10px) / var(--hb-flip-cols, 4))), 1fr));
  gap: 10px;
}
.hb-flip-card {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  perspective: 1000px;
}
.hb-flip-inner {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  min-height: 150px;
  transform-style: preserve-3d;
  transition: transform 0.5s var(--hb-ease-out);
}
/* A photo on any card makes every card at least as tall as a photo card needs, so the rows stay even. */
.hb-flip-tall .hb-flip-inner { min-height: 220px; }
.hb-flip-turned { transform: rotateY(180deg); }
.hb-flip-face {
  grid-area: 1 / 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
  overflow: hidden;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid var(--hb-line);
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}
.hb-flip-front { background: var(--hb-card); }
.hb-flip-card:hover .hb-flip-front { border-color: var(--hb-line-strong); }
/* The answer side: a soft wash of the accent over the page colour, text in the normal ink. */
.hb-flip-back {
  transform: rotateY(180deg);
  background: linear-gradient(var(--hb-accent-soft), var(--hb-accent-soft)), var(--hb-surface);
  border-color: color-mix(in srgb, var(--hb-accent) 30%, transparent);
}
.hb-flip-card:focus-visible .hb-flip-face { outline: 2px solid var(--hb-accent); outline-offset: 2px; }
.hb-flip-label {
  font-size: calc(11 * var(--hb-px, 1px));
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--hb-muted);
  font-variant-numeric: tabular-nums;
}
.hb-flip-back .hb-flip-label { color: var(--hb-accent-ink); }
.hb-flip-question, .hb-flip-answer { flex: 1; display: flex; align-items: center; min-height: 0; }
.hb-flip-question { font-size: calc(14.5 * var(--hb-px, 1px)); line-height: 1.35; font-weight: 600; }
.hb-flip-answer { font-size: calc(13.5 * var(--hb-px, 1px)); line-height: 1.45; }
.hb-flip-foot { display: flex; justify-content: space-between; font-size: calc(11.5 * var(--hb-px, 1px)); color: var(--hb-muted); }
.hb-flip-back img { display: block; flex: none; width: calc(100% + 28px); height: 96px; margin: -12px -14px 4px; object-fit: cover; }
@media (prefers-reduced-motion: reduce) {
  .hb-flip-inner, .hb-flip-turned { transition: none; transform: none; }
  .hb-flip-face, .hb-flip-back { transform: none; backface-visibility: visible; -webkit-backface-visibility: visible; transition: opacity 0.2s var(--hb-ease-out); }
  .hb-flip-inner:not(.hb-flip-turned) .hb-flip-back, .hb-flip-turned .hb-flip-front { opacity: 0; }
}
`;var Ew=`/* Flow: boxes joined by arrows, left to right (.hb-flow-right) or top to bottom (.hb-flow-down). A group is a dashed
   frame with its label (and count) on top; the lit box (from a steps block) gets the accent outline; boxes a walk
   hasn't reached are dimmed; a box's chips fade in when they change; a tapped box's note opens in a panel under the
   diagram. */
.hb-flow { display: flex; flex-direction: column; gap: 10px; }
.hb-flow-box { position: relative; width: 100%; min-width: 0; }
.hb-flow-chain { display: flex; margin: 0; padding: 0; list-style: none; }
.hb-flow-step { display: flex; align-items: center; min-width: 0; }
.hb-flow-right { flex-direction: row; align-items: stretch; }
.hb-flow-right .hb-flow-chain { flex-direction: row; }
.hb-flow-right .hb-flow-step { flex: 1 1 0; align-items: stretch; }
.hb-flow-right .hb-flow-arrow { align-self: center; }
.hb-flow-down, .hb-flow-down .hb-flow-chain { flex-direction: column; align-items: stretch; }
.hb-flow-down .hb-flow-step { flex-direction: column; align-items: stretch; }
.hb-flow-arrow { display: grid; place-items: center; flex: none; width: 24px; color: var(--hb-muted); }
.hb-flow-down .hb-flow-arrow { width: auto; height: 22px; }
.hb-flow-down .hb-flow-arrow svg { transform: rotate(90deg); }
.hb-flow-node {
  position: relative;
  display: flex;
  flex: 1;
  align-items: center;
  gap: 6px;
  min-width: 0;
  min-height: 44px;
  margin: 0;
  padding: 8px 10px;
  border: 1px solid var(--hb-line-strong);
  border-radius: 10px;
  background: var(--hb-surface);
  color: inherit;
  font: inherit;
  font-size: calc(13 * var(--hb-px, 1px));
  line-height: 1.3;
  font-weight: 600;
  text-align: left;
  transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;
}
.hb-flow-right .hb-flow-node { flex-direction: column; justify-content: center; text-align: center; }
button.hb-flow-node { cursor: pointer; }
button.hb-flow-node:hover { border-color: var(--hb-accent); }
button.hb-flow-node:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: 2px; }
.hb-flow-open { background: var(--hb-accent-soft); border-color: color-mix(in srgb, var(--hb-accent) 45%, transparent); }
.hb-flow-lit { border-color: var(--hb-accent); box-shadow: 0 0 0 2px var(--hb-accent); }
.hb-flow-icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 24px;
  height: 24px;
  border-radius: 999px;
  background: var(--hb-accent-soft);
  color: var(--hb-accent-ink);
}
.hb-flow-label { min-width: 0; }
.hb-flow-more { margin-left: auto; color: var(--hb-muted); font-weight: 400; }
.hb-flow-right .hb-flow-more { position: absolute; top: 2px; right: 6px; font-size: calc(12 * var(--hb-px, 1px)); }
.hb-flow-group {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  padding: 6px;
  border: 1px dashed var(--hb-line-strong);
  border-radius: 12px;
  background: var(--hb-card);
}
.hb-flow-group-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 6px; }
.hb-flow-down .hb-flow-group-head { justify-content: flex-start; }
.hb-flow-group-label { font-size: calc(11.5 * var(--hb-px, 1px)); font-weight: 600; color: var(--hb-muted); text-align: center; }
.hb-flow-down .hb-flow-group-label { text-align: left; }
.hb-flow-down .hb-flow-node { flex-wrap: wrap; }
.hb-flow-holds { display: flex; flex-wrap: wrap; gap: 3px; animation: hb-flow-fade 0.2s var(--hb-ease-out); }
.hb-flow-right .hb-flow-holds { justify-content: center; }
.hb-flow-down .hb-flow-holds { flex-basis: 100%; }
@keyframes hb-flow-fade { from { opacity: 0; transform: translateY(-2px); } }
.hb-flow-chip {
  padding: 1px 6px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: var(--hb-well);
  color: var(--hb-ink-2);
  font: calc(11.5 * var(--hb-px, 1px))/calc(16 * var(--hb-px, 1px)) ui-monospace, SFMono-Regular, Menlo, monospace;
  font-weight: 400;
  white-space: nowrap;
}
.hb-flow-chip-accent { background: var(--hb-accent-soft); color: var(--hb-accent-ink); font-weight: 700; }
/* A box the pass hasn't reached yet: faint, its chips only outlined. */
.hb-flow-idle { color: var(--hb-muted); }
.hb-flow-idle .hb-flow-holds { opacity: 0.6; }
.hb-flow-idle .hb-flow-chip { border-style: dashed; border-color: var(--hb-line-strong); background: none; color: var(--hb-muted); font-family: inherit; }
.hb-flow-packet {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 3;
  width: 12px;
  height: 12px;
  margin: -6px 0 0 -6px;
  border-radius: 999px;
  background: var(--hb-accent);
  box-shadow: 0 0 0 4px var(--hb-accent-soft), 0 0 14px var(--hb-accent);
  opacity: 0;
  pointer-events: none;
}
.hb-flow-right .hb-flow-group > .hb-flow-chain { flex: 1; }
.hb-flow-panel {
  padding: 10px 12px;
  border-radius: 10px;
  background: linear-gradient(var(--hb-accent-soft), var(--hb-accent-soft)), var(--hb-surface);
  border: 1px solid color-mix(in srgb, var(--hb-accent) 30%, transparent);
}
.hb-flow-panel-title { font-size: calc(13 * var(--hb-px, 1px)); font-weight: 700; color: var(--hb-accent-ink); }
/* :is(.hb-blocks, .hb-tag) p.x outranks the Desktop rule font-size: inherit on every p, li, blockquote and pre
   in a reply (0,2,0), so a block keeps its own paragraph size there; .x alone still draws it anywhere else. */
.hb-flow-note, :is(.hb-blocks, .hb-tag) p.hb-flow-note { margin: 2px 0 0; font-size: calc(13.5 * var(--hb-px, 1px)); line-height: 1.5; }
@media (prefers-reduced-motion: reduce) {
  .hb-flow-node { transition: none; }
  .hb-flow-holds { animation: none; }
}
`;var Mw=`/* Steps: one step at a time; its place top right, the step's title and text, an optional photo, then a row of dots
   and Back / Next. */
.hb-steps { display: flex; flex-direction: column; gap: 10px; }
.hb-steps-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.hb-steps-place {
  margin-left: auto;
  font-size: calc(12 * var(--hb-px, 1px));
  font-weight: 600;
  color: var(--hb-muted);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.hb-steps-body { display: flex; flex-direction: column; gap: 4px; min-height: 64px; }
.hb-steps-title { font-size: calc(15 * var(--hb-px, 1px)); line-height: calc(21 * var(--hb-px, 1px)); font-weight: 650; }
/* :is(.hb-blocks, .hb-tag) p.x outranks the Desktop rule font-size: inherit on every p, li, blockquote and pre
   in a reply (0,2,0), so a block keeps its own paragraph size there; .x alone still draws it anywhere else. */
.hb-steps-text, :is(.hb-blocks, .hb-tag) p.hb-steps-text { margin: 0; font-size: calc(14 * var(--hb-px, 1px)); line-height: 1.5; color: var(--hb-ink-2); }
.hb-steps-photo { display: block; width: 100%; max-height: 220px; margin-top: 6px; border-radius: 10px; object-fit: cover; }
.hb-steps-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
.hb-steps-dots { display: flex; flex-wrap: wrap; gap: 2px; }
/* Each dot is a 24px target with a small mark inside. */
.hb-steps-dot {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  margin: 0;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
}
.hb-steps-dot::after {
  content: "";
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: var(--hb-line-strong);
  transition: background 0.15s;
}
.hb-steps-dot-on::after { width: 18px; background: var(--hb-accent); }
.hb-steps-dot:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: -2px; border-radius: 999px; }
.hb-steps-moves { display: flex; gap: 6px; margin-left: auto; }
@media (prefers-reduced-motion: reduce) {
  .hb-steps-dot::after { transition: none; }
}
`;var Rw=`/* Layers: the stack on a canvas beside the slab's note, Back / Next and the slab list (side by side when there is
   room, else the list under the drawing). The note and Back / Next use the steps block's classes. */
.hb-layers { display: flex; flex-direction: column; gap: 10px; container-type: inline-size; }
.hb-layers-body { display: grid; gap: 14px; }
@container (min-width: 640px) { .hb-layers-body { grid-template-columns: minmax(0, 1fr) 230px; align-items: start; } }
.hb-layers-stage { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.hb-layers-canvas {
  display: block;
  width: 100%;
  height: clamp(280px, 52cqi, 440px);
  border: 1px solid var(--hb-line);
  border-radius: 12px;
  background: var(--hb-surface);
  cursor: grab;
  touch-action: pan-y;
}
.hb-layers-canvas:active { cursor: grabbing; }
.hb-layers-canvas:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: 2px; }
/* :is(.hb-blocks, .hb-tag) p.x outranks the Desktop rule font-size: inherit on every p, li, blockquote and pre
   in a reply (0,2,0), so a block keeps its own paragraph size there; .x alone still draws it anywhere else. */
.hb-layers-hint, .hb-layers-caption, :is(.hb-blocks, .hb-tag) :is(p.hb-layers-hint, p.hb-layers-caption) { margin: 0; font-size: calc(12 * var(--hb-px, 1px)); color: var(--hb-muted); }
.hb-layers-caption, :is(.hb-blocks, .hb-tag) p.hb-layers-caption { font-size: calc(12.5 * var(--hb-px, 1px)); color: var(--hb-ink-2); }
.hb-layers-side { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
/* Top slab first, as in the drawing. */
.hb-layers-list { display: flex; flex-direction: column-reverse; gap: 4px; margin: 0; padding: 0; list-style: none; }
.hb-layers-slab {
  width: 100%;
  min-height: 32px;
  padding: 5px 10px;
  border: 1px solid var(--hb-line-strong);
  border-radius: 8px;
  background: var(--hb-surface);
  color: var(--hb-ink-2);
  font: inherit;
  font-size: calc(13 * var(--hb-px, 1px));
  text-align: left;
  cursor: pointer;
}
.hb-layers-slab[aria-pressed="true"] { border-color: var(--hb-accent); background: var(--hb-accent-soft); color: var(--hb-accent-ink); font-weight: 650; }
.hb-layers-slab:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: 2px; }
`;var Bw=`/* Progress: a track toward a goal, with checkpoints, threshold bands and segments */
.hb-progress {
  /* The card, its icon, the fill and the ring take the tone of the value: good by default, warn or bad from a band. */
  --hb-tone: var(--hb-good);
  background: color-mix(in srgb, var(--hb-tone) 9%, transparent);
  border-color: color-mix(in srgb, var(--hb-tone) 22%, transparent);
}
.hb-progress-tone-warn { --hb-tone: var(--hb-warn); }
.hb-progress-tone-bad { --hb-tone: var(--hb-bad); }
.hb-progress-head { display: flex; align-items: center; gap: 8px; }
.hb-progress-head .hb-card-title { min-width: 0; }
.hb-progress-icon { display: flex; color: var(--hb-tone); }
.hb-progress-amount {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-left: auto;
  font-size: calc(14 * var(--hb-px, 1px));
  font-weight: 600;
  color: var(--hb-ink-2);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.hb-progress-amount svg { color: var(--hb-tone); }
.hb-progress-pct {
  margin-left: 10px;
  font-size: calc(13 * var(--hb-px, 1px));
  font-weight: 650;
  color: var(--hb-tone);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.hb-progress-track {
  display: block;
  height: 8px;
  margin: 16px 0 4px;
  overflow: hidden;
  border-radius: 999px;
  background: color-mix(in srgb, var(--hb-tone) 20%, transparent);
}
.hb-progress-fill { transform-origin: left; animation: hb-grow 0.9s var(--hb-ease-out); }
.hb-progress-fill { display: block; height: 100%; border-radius: 999px; background: var(--hb-tone); }
.hb-progress-nodes { position: relative; height: 24px; margin-top: 16px; }
.hb-progress-track-steps { position: absolute; top: 8px; margin: 0; }
.hb-progress-fill-steps { position: absolute; top: 8px; height: 8px; }

/* A marked track: the ticks and their labels are placed over and under the bar, so the wrapper holds the positions. */
.hb-progress-line { position: relative; margin: 16px 0 4px; }
.hb-progress-line .hb-progress-track { position: relative; margin: 0; }
.hb-progress-track-zoned { position: relative; }
.hb-progress-band { position: absolute; top: 0; bottom: 0; }
.hb-progress-band-good { background: color-mix(in srgb, var(--hb-good) 34%, transparent); }
.hb-progress-band-warn { background: color-mix(in srgb, var(--hb-warn) 34%, transparent); }
.hb-progress-band-bad { background: color-mix(in srgb, var(--hb-bad) 34%, transparent); }
.hb-progress-mark {
  position: absolute;
  top: -3px;
  width: 2px;
  height: 14px;
  margin-left: -1px;
  border-radius: 1px;
  background: var(--hb-ink-2);
  opacity: 0.55;
  pointer-events: none;
}
.hb-progress-mark-labels { position: relative; height: 15px; margin-top: 6px; }
.hb-progress-mark-labels span {
  position: absolute;
  transform: translateX(-50%);
  max-width: 45%;
  overflow: hidden;
  font-size: calc(11 * var(--hb-px, 1px));
  line-height: calc(15 * var(--hb-px, 1px));
  font-weight: 500;
  color: var(--hb-muted);
  white-space: nowrap;
  text-overflow: ellipsis;
}

/* Parts of one track: each starts where the last ended, cut apart by a hairline of the panel behind them. The track
   under them stays neutral, so the part that is still empty never reads as another green stage. */
.hb-progress-track-parts { background: var(--hb-well); }
.hb-progress-seg { position: absolute; top: 0; bottom: 0; }
.hb-progress-seg + .hb-progress-seg { border-left: 2px solid var(--hb-surface); }
.hb-progress-seg-good { background: var(--hb-good); }
.hb-progress-seg-warn { background: var(--hb-warn); }
.hb-progress-seg-bad { background: var(--hb-bad); }
.hb-progress-dot-good { background: var(--hb-good); }
.hb-progress-dot-warn { background: var(--hb-warn); }
.hb-progress-dot-bad { background: var(--hb-bad); }

/* Ring and gauge: one stroked path, the toned part drawn over the track, the figure in the middle. */
.hb-progress-ring { position: relative; width: 132px; margin: 10px auto 2px; }
.hb-progress-ring svg { display: block; width: 100%; height: auto; overflow: visible; }
.hb-progress-ring-track {
  fill: none;
  stroke: color-mix(in srgb, var(--hb-tone) 20%, transparent);
  stroke-width: 10;
  stroke-linecap: round;
}
.hb-progress-ring-fill { fill: none; stroke: var(--hb-tone); stroke-width: 10; }
.hb-progress-ring-good { stroke: var(--hb-good); }
.hb-progress-ring-warn { stroke: var(--hb-warn); }
.hb-progress-ring-bad { stroke: var(--hb-bad); }
/* A tick across the ring, in the same ink as the bar's mark, so it reads on a pale and on a dark card. */
.hb-progress-ring-mark { stroke: var(--hb-ink-2); stroke-width: 3; stroke-linecap: round; opacity: 0.55; }
.hb-progress-ring-pct {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font-size: calc(20 * var(--hb-px, 1px));
  font-weight: 700;
  letter-spacing: -0.01em;
  color: var(--hb-ink);
  font-variant-numeric: tabular-nums;
}
.hb-progress-ring-dash .hb-progress-ring-pct { padding-bottom: 12px; }

@media (prefers-reduced-motion: reduce) {
  .hb-progress-fill { animation: none; }
}
`;var Ow=`/* Streak */
.hb-streak { padding: 0; overflow: hidden; }
.hb-streak-head { display: flex; align-items: center; gap: 12px; padding: 14px 16px 12px; }
.hb-streak-label {
  font-size: calc(12 * var(--hb-px, 1px));
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--hb-accent-ink);
}
.hb-streak-count {
  font-size: calc(32 * var(--hb-px, 1px));
  line-height: calc(38 * var(--hb-px, 1px));
  font-weight: 800;
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
}
.hb-streak-count span { text-transform: capitalize; }
.hb-streak-medal {
  flex: none;
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  margin-left: auto;
  border-radius: 999px;
  color: #fff;
  background: radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--hb-chart-2) 45%, #fff), var(--hb-chart-2) 55%,
    color-mix(in srgb, var(--hb-chart-2) 75%, #000));
  box-shadow: 0 8px 20px -8px color-mix(in srgb, var(--hb-chart-2) 70%, transparent);
}
.hb-streak-week { display: grid; padding: 12px 8px; border-top: 1px solid var(--hb-line); }
.hb-streak-day { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.hb-streak-day-label { font-size: calc(12.5 * var(--hb-px, 1px)); color: var(--hb-muted); }
.hb-streak-done {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 999px;
  background: var(--hb-accent-soft);
  color: var(--hb-accent-ink);
}
.hb-streak-date {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  font-size: calc(16 * var(--hb-px, 1px));
  color: var(--hb-muted);
  font-variant-numeric: tabular-nums;
}
.hb-streak-dot { width: 4px; height: 4px; border-radius: 999px; }
.hb-streak-today .hb-streak-day-label, .hb-streak-today .hb-streak-date { font-weight: 700; color: var(--hb-ink); }
.hb-streak-today .hb-streak-dot { background: var(--hb-ink-2); }
`;var zw=`/* A row of pill buttons (the pills themselves are in styles/shared.css). */
.hb-actions { display: flex; flex-wrap: wrap; gap: 8px; }
`;var _w=`/* Tiles: cover cards. Every card keeps the cover shape \u2014 its height comes from its aspect-ratio, never from the
   text, so rows stay even however long a reason is. The reason reads in up to three lines (the reader cuts it to
   about 120 characters between words), in full white with a shadow, and the photo stays bright: only the caption
   block darkens behind the text, there is no overlay over the whole card. */
.hb-tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }
.hb-tile {
  position: relative;
  display: block;
  aspect-ratio: 1 / 1.05;
  margin: 0;
  padding: 0;
  overflow: hidden;
  border: 0;
  border-radius: 20px;
  color: #fff;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: transform 0.15s var(--hb-ease-out);
}
.hb-tile:hover { transform: translateY(-1px); }
.hb-tile:active { transform: scale(0.98); }
.hb-tile:disabled { cursor: default; transform: none; }
.hb-tile-static { cursor: default; }
.hb-tile-static:hover,
.hb-tile-static:active { transform: none; }
/* A tile with details sits in a cell that takes its place in the grid, the \u24D8 in the cell's top-right corner on a
   frosted dot (it lies over a photo). A tile with neither run nor ask opens its details on a tap. The open details
   are a row of the grid right after the tile's own row: they span every column, and dense packing fills the tile's
   row first, so on a phone, where the grid wraps, they open under the tile tapped. */
.hb-tile-cell { position: relative; min-width: 0; }
.hb-tile-cell > .hb-tile { width: 100%; }
.hb-tile-open { cursor: pointer; }
.hb-tile-cell > .hb-info-mark { position: absolute; top: 8px; right: 8px; z-index: 1; }
.hb-tile-cell > .hb-info-mark:not([aria-expanded="true"]) { color: #fff; background: rgba(12, 8, 24, 0.42); backdrop-filter: blur(6px); }
.hb-tiles:has(> .hb-info-peek-at) { grid-auto-flow: row dense; }
.hb-tiles > .hb-info-peek-at > .hb-info-peek { grid-column: 1 / -1; margin-top: 0; }
.hb-tile:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: 2px; }
.hb-tile img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.hb-tile-icon {
  position: absolute;
  top: 12px;
  left: 12px;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.22);
  backdrop-filter: blur(8px);
}
/* The scrim is localized: it is the caption block's own background, so it fades in over the text and nowhere
   else \u2014 the photo above the caption keeps its full brightness. It is already dark by the title (the top third of
   the fade does most of the work), so a title over snow or sky reads as well as the lines under it. */
.hb-tile-text {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 30px 12px 12px 14px;
  background: linear-gradient(180deg, rgba(12, 8, 24, 0) 0%, rgba(12, 8, 24, 0.46) 34%, rgba(12, 8, 24, 0.72) 100%);
}
.hb-tile-title { font-size: calc(15.5 * var(--hb-px, 1px)); line-height: calc(20 * var(--hb-px, 1px)); font-weight: 700; letter-spacing: -0.01em; text-shadow: 0 1px 8px rgba(0, 0, 0, 0.3); }
.hb-tile-subtitle {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-size: calc(12.5 * var(--hb-px, 1px));
  line-height: calc(16 * var(--hb-px, 1px));
  color: #fff;
  text-shadow: 0 1px 2px rgba(12, 8, 24, 0.55);
}
@media (prefers-reduced-motion: reduce) {
  .hb-tile { transition: none; }
}
`;var Lw=`/* Checklist */
.hb-checklist { display: flex; flex-direction: column; }
.hb-checklist-head { display: flex; align-items: baseline; gap: 8px; }
.hb-checklist-head .hb-card-title { flex: 1; min-width: 0; }
.hb-checklist-count {
  margin-left: auto;
  font-size: calc(12.5 * var(--hb-px, 1px));
  font-weight: 600;
  color: var(--hb-muted);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.hb-checklist-count-done { color: var(--hb-good); }
.hb-checklist-track { display: block; height: 6px; margin: 8px 0 4px; overflow: hidden; border-radius: 999px; background: var(--hb-well); }
.hb-checklist-fill { display: block; width: 100%; height: 100%; border-radius: 999px; background: var(--hb-good); transform-origin: left; transition: transform 0.3s var(--hb-ease-out); }
.hb-sr { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
.hb-checklist-compact { display: flex; gap: 4px; margin: 8px 0 4px; }
.hb-check-seg {
  flex: 1 1 0; min-width: 8px; height: 18px; padding: 0; border: 1px solid var(--hb-line-strong);
  border-radius: 5px; background: var(--hb-well); cursor: pointer; transition: background 0.15s, border-color 0.15s;
}
.hb-check-seg.hb-check-active { border-color: var(--hb-accent); background: var(--hb-accent-soft); }
.hb-check-seg.hb-check-blocked { border-color: var(--hb-warn); background: color-mix(in srgb, var(--hb-warn) 22%, transparent); }
.hb-check-seg.hb-check-skipped { border-style: dashed; border-color: var(--hb-muted); }
.hb-check-seg.hb-check-on { border-color: var(--hb-good); background: var(--hb-good); }
.hb-check-seg.hb-check-pointer { outline: 2px solid var(--hb-accent); outline-offset: 2px; }
.hb-check-seg:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: 2px; }
.hb-checklist-group-label { padding: 10px 0 2px; font-size: calc(12 * var(--hb-px, 1px)); font-weight: 700; color: var(--hb-muted); }
.hb-check {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  width: 100%;
  margin: 0;
  padding: 7px 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
/* An item with details: the \u24D8 ends the row, level with the first line; the tick button takes the rest. The open details
   sit under the row, the notch under the \u24D8. */
.hb-checklist-row-info { display: flex; align-items: flex-start; }
.hb-checklist-row-info > .hb-check { flex: 1 1 0; width: auto; min-width: 0; }
.hb-checklist-row-info > .hb-info-mark { margin: 6px 0 0 8px; }
.hb-checklist-group > .hb-info-peek, .hb-checklist-plain > .hb-info-peek { margin: 2px 0 8px; }
.hb-check:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: 2px; border-radius: 8px; }
.hb-check-mark {
  flex: none;
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  margin-top: 0.5px;
  border: 2px solid var(--hb-line-strong);
  border-radius: 999px;
  color: var(--hb-muted);
  font-size: calc(11 * var(--hb-px, 1px));
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  transition: background 0.15s, border-color 0.15s;
}
/* The state is a shape on the same 22px mark, so no icon has to carry it: a dot for the item being worked on, a bar
   for one that cannot move, a dashed ring for one dropped on purpose. */
.hb-check-mark::after { content: ""; display: block; border-radius: 999px; }
.hb-check-active .hb-check-mark { border-color: var(--hb-accent); }
.hb-check-active .hb-check-mark::after { width: 8px; height: 8px; background: var(--hb-accent); }
.hb-check-blocked .hb-check-mark { border-color: var(--hb-warn); }
.hb-check-blocked .hb-check-mark::after { width: 10px; height: 2px; background: var(--hb-warn); }
.hb-check-skipped .hb-check-mark { border-style: dashed; border-color: var(--hb-muted); }
.hb-check-pointer .hb-check-mark { border-color: var(--hb-accent); }
.hb-check-on .hb-check-mark { border-color: var(--hb-good); background: var(--hb-good); color: var(--hb-surface); }
.hb-check-text { flex: 1; min-width: 0; font-size: calc(14.5 * var(--hb-px, 1px)); line-height: calc(21 * var(--hb-px, 1px)); transition: color 0.15s; }
.hb-check-line { display: flex; align-items: baseline; gap: 8px; }
.hb-check-label { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.hb-check-state { flex: none; font-size: calc(11.5 * var(--hb-px, 1px)); font-weight: 600; color: var(--hb-muted); white-space: nowrap; }
.hb-check-blocked .hb-check-state { color: var(--hb-warn); }
.hb-check-owner { flex: none; font-size: calc(11.5 * var(--hb-px, 1px)); color: var(--hb-muted); white-space: nowrap; }
.hb-check-note { display: block; margin-top: 2px; font-size: calc(12 * var(--hb-px, 1px)); line-height: calc(18 * var(--hb-px, 1px)); color: var(--hb-muted); overflow-wrap: anywhere; }
.hb-check-source { display: block; margin-top: 1px; font-size: calc(11 * var(--hb-px, 1px)); color: var(--hb-muted); }
.hb-check-on .hb-check-text { color: var(--hb-muted); }
.hb-check-on .hb-check-label { text-decoration: line-through; text-decoration-thickness: 1px; }
@media (prefers-reduced-motion: reduce) {
  .hb-checklist-fill, .hb-check-mark, .hb-check-text, .hb-check-seg { transition: none; }
}
`;var Dw=`/* Calculator; a form's slider uses the same .hb-calc-head, .hb-calc-label, .hb-calc-value and .hb-range. */
.hb-calc { display: flex; flex-direction: column; }
/* At the top of a reply sliders stop at 720px rather than stretching across a wide board, placed or not; in a
   layout block they fill their place. */
.hb-blocks > .hb-calc, .hb-blocks > .hb-place > .hb-calc,
.hb-blocks > .hb-slot > .hb-calc, .hb-blocks > .hb-slot > .hb-place > .hb-calc { max-width: 720px; }
.hb-calc-slider { display: block; padding: 8px 0; }
.hb-calc-head { display: flex; align-items: baseline; gap: 8px; }
.hb-calc-label { flex: 1; min-width: 0; font-size: calc(13.5 * var(--hb-px, 1px)); font-weight: 600; color: var(--hb-ink-2); }
.hb-calc-value { font-size: calc(15 * var(--hb-px, 1px)); font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap; }
.hb-range { display: block; width: 100%; margin: 8px 0 0; accent-color: var(--hb-accent); cursor: pointer; }
.hb-calc-ends { display: flex; justify-content: space-between; font-size: calc(11 * var(--hb-px, 1px)); color: var(--hb-muted); font-variant-numeric: tabular-nums; }
.hb-calc-results { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 8px; margin-top: 8px; }
/* A calculator's live chart sits in the calculator's card, so it drops its own card look. */
.hb-calc > .hb-chart { margin-top: 10px; padding: 10px 0 0; border: 0; border-top: 1px solid var(--hb-line); border-radius: 0; background: none; }
.hb-calc-result { min-width: 0; padding: 10px 14px; border-radius: 14px; background: var(--hb-accent-soft); }
.hb-calc-result-label { font-size: calc(12 * var(--hb-px, 1px)); font-weight: 600; color: var(--hb-accent-ink); }
.hb-calc-result-value {
  margin-top: 2px;
  font-size: calc(20 * var(--hb-px, 1px));
  line-height: 1.2;
  font-weight: 800;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
`;var Hw=`/* Simulation: a title with the view switch, then Play, the time scrubber and the sliders, then the piles of dots or
   the line chart. The sliders use the calculator's .hb-calc-slider and .hb-range; the legend the chart's. */
.hb-sim { display: flex; flex-direction: column; gap: 12px; container-type: inline-size; }
.hb-blocks > .hb-sim, .hb-blocks > .hb-place > .hb-sim,
.hb-blocks > .hb-slot > .hb-sim, .hb-blocks > .hb-slot > .hb-place > .hb-sim { max-width: 720px; }
.hb-sim-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 12px; }
.hb-sim-switch { display: inline-flex; gap: 2px; padding: 3px; border-radius: 999px; background: var(--hb-well); }
.hb-sim-switch button {
  min-height: 30px;
  padding: 5px 12px;
  border: 0;
  border-radius: 999px;
  background: none;
  color: var(--hb-ink-2);
  font: inherit;
  font-size: calc(12.5 * var(--hb-px, 1px));
  font-weight: 600;
  cursor: pointer;
}
.hb-sim-switch button[aria-pressed="true"] { background: var(--hb-surface); color: var(--hb-ink); box-shadow: 0 1px 2px var(--hb-line-strong); }
.hb-sim-switch button:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: 1px; }
.hb-sim-controls { display: grid; grid-template-columns: 1fr; gap: 0 18px; align-items: center; }
@container (min-width: 560px) { .hb-sim-controls { grid-template-columns: auto 1fr 1fr; } }
.hb-sim-play { justify-self: start; }
.hb-sim-piles { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px; }
.hb-sim-pile { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.hb-sim-pile-name { font-size: calc(12.5 * var(--hb-px, 1px)); font-weight: 600; color: var(--hb-ink-2); }
.hb-sim-amount { font-size: calc(20 * var(--hb-px, 1px)); font-weight: 700; letter-spacing: -0.01em; font-variant-numeric: tabular-nums; }
.hb-sim-canvas { display: block; width: 100%; border-bottom: 1px solid var(--hb-line-strong); }
.hb-sim-chart { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.hb-sim-chart svg { display: block; overflow: visible; }
.hb-sim-chart text { font-size: calc(11 * var(--hb-px, 1px)); fill: var(--hb-muted); font-variant-numeric: tabular-nums; }
.hb-sim-grid { stroke: var(--hb-line); }
.hb-sim-line { fill: none; stroke: currentColor; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
.hb-sim-point { fill: currentColor; stroke: var(--hb-surface); stroke-width: 2; }
`;var $w=`/* Form: at most 720px wide at the top of a reply (like a calculator), placed or not, filling its place in a
   layout block. */
.hb-blocks > .hb-form, .hb-blocks > .hb-place > .hb-form,
.hb-blocks > .hb-slot > .hb-form, .hb-blocks > .hb-slot > .hb-place > .hb-form { max-width: 720px; }
.hb-form-field { display: block; padding: 8px 0; }
.hb-form fieldset { min-width: 0; margin: 0; padding: 0; border: 0; }
.hb-form-sent fieldset { opacity: 0.6; }
.hb-form-label { display: block; margin-bottom: 6px; font-size: calc(13.5 * var(--hb-px, 1px)); font-weight: 600; color: var(--hb-ink-2); }
.hb-input {
  display: block;
  width: 100%;
  min-width: 0;
  height: 38px;
  padding: 0 12px;
  border: 1px solid var(--hb-line-strong);
  border-radius: 12px;
  background: var(--hb-surface);
  color: var(--hb-ink);
  font: inherit;
  font-size: calc(14 * var(--hb-px, 1px));
  color-scheme: light dark;
}
textarea.hb-input { height: auto; padding: 8px 12px; line-height: calc(20 * var(--hb-px, 1px)); resize: vertical; }
.hb-input:focus { outline: 2px solid var(--hb-accent); outline-offset: -1px; }
.hb-input::placeholder { color: var(--hb-muted); }
.hb-options { display: flex; flex-wrap: wrap; gap: 8px; }
.hb-option {
  min-height: 34px;
  max-width: 100%;
  margin: 0;
  padding: 6px 14px;
  border: 1px solid var(--hb-line-strong);
  border-radius: 999px;
  background: none;
  color: var(--hb-ink);
  font: inherit;
  font-size: calc(13.5 * var(--hb-px, 1px));
  line-height: calc(18 * var(--hb-px, 1px));
  text-align: left;
  cursor: pointer;
  transition: background 0.15s, border-color 0.15s;
}
.hb-option:hover { background: var(--hb-well); }
.hb-option-on, .hb-option-on:hover { border-color: var(--hb-accent); background: var(--hb-accent-soft); color: var(--hb-accent-ink); font-weight: 600; }
.hb-option:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: 2px; }
.hb-option:disabled { cursor: default; }
.hb-form-foot { display: flex; align-items: center; justify-content: flex-end; gap: 12px; margin-top: 8px; }
.hb-form-done { flex: 1; font-size: calc(12.5 * var(--hb-px, 1px)); font-weight: 600; color: var(--hb-good); }
/* Form extras: group headings, option notes, a select's note and a slider's end words */
.hb-form-group { padding: 12px 0 0; font-size: calc(12 * var(--hb-px, 1px)); font-weight: 700; color: var(--hb-muted); }
.hb-option-note { display: block; font-size: calc(11.5 * var(--hb-px, 1px)); line-height: calc(15 * var(--hb-px, 1px)); font-weight: 400; color: var(--hb-muted); }
.hb-option-on .hb-option-note { color: var(--hb-accent-ink); }
.hb-form-note { display: block; margin-top: 4px; font-size: calc(12 * var(--hb-px, 1px)); line-height: calc(16 * var(--hb-px, 1px)); color: var(--hb-muted); }
.hb-form-ends { display: flex; justify-content: space-between; gap: 8px; margin-top: 2px; font-size: calc(11 * var(--hb-px, 1px)); color: var(--hb-muted); }
@media (prefers-reduced-motion: reduce) {
  .hb-option { transition: none; }
}
`;var Uw=`/* briefing: Today's sky band. Fixed sky gradients with white text (every stop at least 4.5:1, a test checks); the counts
   sit on soft tinted chips, not loud badges. */
.hb-brief { position: relative; overflow: hidden; display: flex; flex-direction: column; gap: 8px; padding: 14px 18px;
  border-radius: 18px; color: #fff; background: linear-gradient(160deg, #1d4fa3, #3a6cc0); }
.hb-brief::after { content: ""; position: absolute; inset: 0; pointer-events: none; opacity: .5; }
.hb-brief > * { position: relative; z-index: 1; }
.hb-brief-clear { background: linear-gradient(160deg, #1d4fa3 0%, #2c62bd 60%, #3a6cc0 100%); }
.hb-brief-cloud { background: linear-gradient(160deg, #3f4c63 0%, #55637c 60%, #66748c 100%); }
.hb-brief-rain { background: linear-gradient(160deg, #34435b 0%, #4d5e78 55%, #5f708a 100%); }
.hb-brief-rain::after { background: repeating-linear-gradient(105deg, transparent 0 13px, rgba(255, 255, 255, .08) 13px 14px); }
.hb-brief-snow { background: linear-gradient(160deg, #4a5d7c 0%, #5a6d8c 60%, #627592 100%); }
.hb-brief-storm { background: linear-gradient(160deg, #262f45 0%, #44506b 60%, #5a6680 100%); }
.hb-brief-fog { background: linear-gradient(160deg, #525a68 0%, #646d7b 60%, #6b7482 100%); }
.hb-brief-night { background: linear-gradient(160deg, #141b38 0%, #2a3566 60%, #45508a 100%); }
.hb-brief-top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start; gap: 6px 16px; }
.hb-brief-hello { display: flex; flex-direction: column; min-width: 0; }
.hb-brief-date { font-size: calc(12 * var(--hb-px, 1px)); opacity: .85; }
.hb-brief h2 { margin: 2px 0 0; font-size: calc(19 * var(--hb-px, 1px)); line-height: 1.2; font-weight: 700; letter-spacing: -0.01em; color: #fff; }
.hb-brief-wx { display: flex; flex-direction: column; align-items: flex-end; text-align: right; }
.hb-brief-temp { font-size: calc(26 * var(--hb-px, 1px)); line-height: 1; font-weight: 700; font-variant-numeric: tabular-nums; }
.hb-brief-sky { margin-top: 2px; font-size: calc(12 * var(--hb-px, 1px)); opacity: .9; }
/* :is(.hb-blocks, .hb-tag) p.x outranks the Desktop rule font-size: inherit on every p, li, blockquote and pre
   in a reply (0,2,0), so a block keeps its own paragraph size there; .x alone still draws it anywhere else. */
.hb-brief-line, :is(.hb-blocks, .hb-tag) p.hb-brief-line { margin: 0; font-size: calc(15 * var(--hb-px, 1px)); line-height: 1.4; font-weight: 600; }
.hb-brief-bad, .hb-brief-good { padding: 1px 6px; border-radius: 6px; }
.hb-brief-bad { background: rgba(255, 110, 110, .3); }
.hb-brief-good { background: rgba(110, 230, 160, .26); }
`;var jw=`/* tracker: Needs you | Handled. Small and quiet: an 11px state pill, 18px count badges, a 3px coloured edge by
   state, outline help buttons, one solid pay link. */
.hb-tr { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.hb-tr-switch { align-self: flex-start; display: inline-flex; gap: 2px; padding: 3px; border-radius: 999px; background: var(--hb-well); }
.hb-tr-switch button { all: unset; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px;
  border-radius: 999px; font-size: calc(13 * var(--hb-px, 1px)); font-weight: 600; color: var(--hb-muted); }
.hb-tr-switch button[aria-selected="true"] { background: var(--hb-surface); color: var(--hb-ink); box-shadow: 0 1px 3px rgba(15, 20, 30, .14); }
.hb-tr-switch button:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: 2px; }
.hb-tr-badge { min-width: 18px; height: 18px; padding: 0 6px; border-radius: 999px; display: inline-grid; place-items: center;
  font-size: calc(11 * var(--hb-px, 1px)); font-weight: 700; font-variant-numeric: tabular-nums; background: var(--hb-line-strong); color: var(--hb-ink); }
.hb-tr-badge-red { background: #d63b2f; color: #fff; }
.hb-tr-badge-green { background: var(--hb-good); color: #fff; }
.hb-tr-pulse { animation: hb-tr-pulse 1.2s ease 1; }
@keyframes hb-tr-pulse { 0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--hb-good) 60%, transparent); }
  100% { box-shadow: 0 0 0 8px transparent; } }
.hb-tr-list { display: flex; flex-direction: column; gap: 8px; }
.hb-tr-card, .hb-tr-row { display: flex; flex-direction: column; gap: 6px; min-width: 0; padding: 10px 12px;
  border: 1px solid var(--hb-line); border-left: 3px solid var(--hb-line-strong); border-radius: 12px; background: var(--hb-card); }
.hb-tr-overdue { border-left-color: #d63b2f; }
.hb-tr-today, .hb-tr-soon { border-left-color: #e08a1e; }
.hb-tr-closed { border-left-color: var(--hb-good); background: color-mix(in srgb, var(--hb-good) 7%, var(--hb-card)); }
.hb-tr-protected { border-left-color: #d63b2f; }
.hb-tr-top { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; }
.hb-tr-title { font-size: calc(14 * var(--hb-px, 1px)); font-weight: 600; line-height: 1.3; min-width: 0; overflow-wrap: anywhere; }
.hb-tr-amount { font-size: calc(13 * var(--hb-px, 1px)); font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap; }
.hb-tr-pill { align-self: flex-start; display: inline-flex; align-items: center; gap: 5px; padding: 3px 7px; border-radius: 999px;
  font-size: calc(11 * var(--hb-px, 1px)); line-height: 1.2; font-weight: 600; background: var(--hb-well); color: var(--hb-muted); }
.hb-tr-pill::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.hb-tr-pill-overdue { color: #c4321f; background: color-mix(in srgb, #d63b2f 12%, transparent); }
.hb-tr-pill-today, .hb-tr-pill-soon { color: #9a5a00; background: color-mix(in srgb, #e08a1e 14%, transparent); }
.dark .hb-tr-pill-overdue { color: #ff9a8a; }
.dark .hb-tr-pill-today, .dark .hb-tr-pill-soon { color: #ffc46b; }
.hb-tr-acts { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.hb-tr-go, .hb-tr-help { font-size: calc(12 * var(--hb-px, 1px)); font-weight: 600; padding: 4px 10px; border-radius: 999px; line-height: 1.3; }
.hb-tr-go { background: var(--hb-accent); color: var(--hb-on-accent); text-decoration: none; }
.hb-tr-help { all: unset; cursor: pointer; font-size: calc(12 * var(--hb-px, 1px)); font-weight: 600; padding: 3px 10px; border-radius: 999px;
  border: 1px solid var(--hb-accent); color: var(--hb-accent-ink); }
.hb-tr-go:focus-visible, .hb-tr-help:focus-visible, .hb-tr-link:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: 2px; }
.hb-tr-verb { font-size: calc(11 * var(--hb-px, 1px)); font-weight: 700; color: var(--hb-muted); white-space: nowrap; }
.hb-tr-closed .hb-tr-verb { color: var(--hb-good); }
.hb-tr-protected .hb-tr-verb { color: #c4321f; }
.dark .hb-tr-protected .hb-tr-verb { color: #ff9a8a; }
.hb-tr-why { font-size: calc(12.5 * var(--hb-px, 1px)); color: var(--hb-muted); }
.hb-tr-link { all: unset; cursor: pointer; align-self: flex-start; font-size: calc(12 * var(--hb-px, 1px)); color: var(--hb-muted); text-decoration: underline;
  text-underline-offset: 3px; }
.hb-tr-details summary { cursor: pointer; width: max-content; font-size: calc(12 * var(--hb-px, 1px)); color: var(--hb-muted); }
.hb-tr-details dl { display: grid; grid-template-columns: max-content 1fr; gap: 3px 10px; margin: 6px 0 0; padding: 8px 10px;
  border-radius: 8px; background: var(--hb-well); font-size: calc(12 * var(--hb-px, 1px)); }
.hb-tr-details dt { color: var(--hb-muted); }
.hb-tr-details dd { margin: 0; min-width: 0; overflow-wrap: anywhere; }
/* :is(.hb-blocks, .hb-tag) p.x outranks the Desktop rule font-size: inherit on every p, li, blockquote and pre
   in a reply (0,2,0), so a block keeps its own paragraph size there; .x alone still draws it anywhere else. */
.hb-tr-empty, :is(.hb-blocks, .hb-tag) p.hb-tr-empty { margin: 0; font-size: calc(13 * var(--hb-px, 1px)); color: var(--hb-muted); }
@media (prefers-reduced-motion: reduce) { .hb-tr-pulse { animation: none; } }
`;var Iw=`/* prepared: photo ideas, two by two, captions on a dark scrim; small, quiet buttons. */
.hb-prep { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.hb-prep-label { font-size: calc(12 * var(--hb-px, 1px)); font-weight: 700; letter-spacing: .04em; text-transform: uppercase; color: var(--hb-muted); }
.hb-prep-group { display: flex; flex-direction: column; gap: 8px; padding: 10px 12px; border: 1px solid var(--hb-line);
  border-radius: 12px; background: var(--hb-card); }
.hb-prep-head { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; }
.hb-prep-title { font-size: calc(14 * var(--hb-px, 1px)); font-weight: 600; }
.hb-prep-date { font-size: calc(12 * var(--hb-px, 1px)); color: var(--hb-muted); white-space: nowrap; }
.hb-prep-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
.hb-prep-idea { all: unset; cursor: pointer; position: relative; overflow: hidden; border-radius: 10px; aspect-ratio: 4 / 3;
  max-width: 100%; background: linear-gradient(140deg, #6b7a99, #a3b0c7); }
.hb-prep-idea img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.hb-prep-idea:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: 2px; }
.hb-prep-cap { position: absolute; inset: auto 0 0 0; padding: 16px 8px 6px; color: #fff; font-size: calc(12 * var(--hb-px, 1px)); font-weight: 600;
  line-height: 1.25; background: linear-gradient(180deg, transparent, rgba(10, 8, 20, .72)); display: flex; flex-direction: column; }
.hb-prep-cap small { font-size: calc(10.5 * var(--hb-px, 1px)); font-weight: 500; opacity: .85; }
.hb-prep-ask { all: unset; cursor: pointer; align-self: flex-start; font-size: calc(12 * var(--hb-px, 1px)); font-weight: 600; padding: 3px 10px;
  border-radius: 999px; border: 1px solid var(--hb-accent); color: var(--hb-accent-ink); }
.hb-prep-ask:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: 2px; }
`;var Yw=`/* calendar: one flat, wide strip after Odie's Today. Date | next event and the day's events | the week. It stacks on
   a phone. */
.hb-blocks .hb-cal { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 18px;
  padding: 12px 16px; border-radius: 22px;
  background: linear-gradient(110deg, color-mix(in srgb, #8a63d2 12%, var(--hb-card)),
    color-mix(in srgb, #e86aa6 9%, var(--hb-card)) 80%); }
@media (max-width: 760px) { .hb-blocks .hb-cal { grid-template-columns: auto minmax(0, 1fr); }
  .hb-cal-week { grid-column: 1 / -1; } }

.hb-cal-date { display: flex; flex-direction: column; align-items: center; min-width: 76px; padding-right: 16px;
  border-right: 1px solid var(--hb-line); }
.hb-cal-weekday { font-size: calc(12 * var(--hb-px, 1px)); font-weight: 700; text-transform: uppercase; letter-spacing: .04em; color: var(--hb-ink-2); }
.hb-cal-day { font-size: calc(44 * var(--hb-px, 1px)); line-height: 1; font-weight: 800; letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }
.hb-cal-month { font-size: calc(11.5 * var(--hb-px, 1px)); color: var(--hb-muted); white-space: nowrap; }

.hb-cal-mid { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.hb-cal-next-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; min-width: 0; }
.hb-cal-title { font-size: calc(13 * var(--hb-px, 1px)); font-weight: 700; color: var(--hb-ink-2); }
.hb-cal-next { display: inline-flex; align-items: baseline; gap: 8px; min-width: 0; }
.hb-cal-next-when { font-size: calc(12 * var(--hb-px, 1px)); font-weight: 700; color: var(--hb-accent); }
.hb-cal-next-time { font-size: calc(15 * var(--hb-px, 1px)); font-weight: 700; font-variant-numeric: tabular-nums; }
.hb-cal-next-title { font-size: calc(14 * var(--hb-px, 1px)); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hb-cal-ask { all: unset; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 12px;
  border-radius: 99px; background: var(--hb-ink); color: var(--hb-surface, #fff); font-size: calc(12.5 * var(--hb-px, 1px)); font-weight: 600;
  margin-left: auto; }
.hb-cal-ask:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: 2px; }
.hb-cal-events { list-style: none; margin: 0; padding: 0 28px 2px 0; display: flex; gap: 5px; overflow-x: auto; overflow-y: hidden;
  scrollbar-width: none; mask-image: linear-gradient(to right, #000 calc(100% - 28px), transparent);
  -webkit-mask-image: linear-gradient(to right, #000 calc(100% - 28px), transparent); }
.hb-cal-events li { flex: 0 0 auto; display: inline-flex; align-items: baseline; gap: 4px; padding: 2px 8px;
  border-radius: 99px; background: color-mix(in srgb, var(--hb-surface, #fff) 70%, transparent);
  border: 1px solid var(--hb-line); font-size: calc(11 * var(--hb-px, 1px)); line-height: 1.5; white-space: nowrap; }
.hb-cal-event-time { font-weight: 700; color: var(--hb-ink-2); font-variant-numeric: tabular-nums; }
.hb-cal-event-title { font-weight: 500; }
.hb-cal-empty { font-size: calc(13 * var(--hb-px, 1px)); color: var(--hb-muted); }

.hb-cal-week { list-style: none; margin: 0; padding: 3px; display: grid; grid-template-columns: repeat(7, 30px); gap: 2px;
  border-radius: 16px; background: color-mix(in srgb, var(--hb-surface, #fff) 70%, transparent); border: 1px solid var(--hb-line); }
@media (max-width: 760px) { .hb-cal-week { grid-template-columns: repeat(7, minmax(0, 1fr)); } }
.hb-cal-week li { display: flex; flex-direction: column; align-items: center; gap: 1px; padding: 3px 0; border-radius: 10px;
  font-size: calc(10 * var(--hb-px, 1px)); color: var(--hb-muted); }
.hb-cal-week li b { font-size: calc(13 * var(--hb-px, 1px)); font-weight: 600; color: var(--hb-ink-2); font-variant-numeric: tabular-nums; }
.hb-cal-week li i { width: 4px; height: 4px; border-radius: 50%; }
.hb-cal-week li.has-events i { background: var(--hb-accent); }
.hb-cal-week li.is-selected { background: var(--hb-ink); color: var(--hb-surface, #fff); }
.hb-cal-week li.is-selected b { color: var(--hb-surface, #fff); }
.hb-cal-week li.is-selected.has-events i { background: var(--hb-surface, #fff); }
/* An event with details: a tap anywhere on it opens them, the \u24D8 follows its name (smaller than elsewhere, with no
   height of its own, so the pill keeps its size; its centre stays within 2px of where the peek's notch aims), and the
   open details take one full-width row of the card (core/info/ItemPeek.tsx): after the strip when wide, between the
   events and the week when stacked on a phone. Shut, the row draws nothing (info.css), so it adds no grid gap. */
.hb-cal-event-open { cursor: pointer; }
.hb-cal-event-open > .hb-info-mark { width: 18px; height: 18px; margin: -4px 0; }
.hb-cal-event-open > .hb-info-mark svg { width: 14px; height: 14px; }
.hb-cal > .hb-info-peeks { grid-column: 1 / -1; }
.hb-cal > .hb-info-peeks > .hb-info-peek-at > .hb-info-peek { margin-top: 0; }
@media (max-width: 760px) { .hb-cal > .hb-info-peeks { order: 1; } .hb-cal > .hb-cal-week { order: 2; } }
`;var Gw=`/* upnext: Odie's Up Next cards. Each card takes its kind's two pastel colours (--ka, --kb from EventArt's kindVars),
   and the deep night pair in dark mode (--kda, --kdb). */
.hb-up { display: flex; flex-direction: column; gap: 10px; container-type: inline-size; }
.hb-up-row { --up-n: 2; }
/* Only whole cards: as many as fit the width (about 160px or more each), never one sliced at the edge. The rest
   scroll in, a card at a time. */
@container (min-width: 520px) { .hb-up-row { --up-n: 3; } }
@container (min-width: 700px) { .hb-up-row { --up-n: 4; } }
@container (min-width: 880px) { .hb-up-row { --up-n: 5; } }
@container (min-width: 1060px) { .hb-up-row { --up-n: 6; } }
.hb-up-heading { font-size: calc(13 * var(--hb-px, 1px)); font-weight: 700; color: var(--hb-ink-2); }
.hb-up-row { display: flex; gap: 12px; overflow-x: auto; overflow-y: hidden; scroll-snap-type: x mandatory; padding: 2px 0 8px;
  scrollbar-width: none; }
.hb-up-card { all: unset; box-sizing: border-box; cursor: pointer; scroll-snap-align: start; flex: 0 0 calc((100% - (var(--up-n) - 1) * 12px) / var(--up-n));
  min-width: 0; min-height: 168px; padding: 12px; border-radius: 24px; display: flex; flex-direction: column;
  background: linear-gradient(150deg, var(--ka), var(--kb)); color: #1d1a2c; border: 1px solid rgba(255, 255, 255, .6);
  box-shadow: 0 14px 30px -22px rgba(40, 30, 70, .45); transition: transform .15s var(--hb-ease-out); }
.dark .hb-up-card { background: linear-gradient(150deg, var(--kda), var(--kdb)); color: #f4f2fb; border-color: rgba(255, 255, 255, .08); }
.hb-up-card:hover { transform: translateY(-2px); }
.hb-up-card:active { transform: scale(.98); }
.hb-up-card:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: 2px; }
/* A card with details sits in a cell that takes its place in the row; the \u24D8 is in the cell's bottom-right corner,
   where nothing else of the card is (the art is top-right). The open details sit once after the row (in the compact
   grid, right after the card: see there). */
.hb-up-cell { position: relative; display: flex; flex: 0 0 calc((100% - (var(--up-n) - 1) * 12px) / var(--up-n)); min-width: 0;
  scroll-snap-align: start; }
.hb-up-cell > .hb-up-card { flex: 1 1 auto; }
.hb-up-cell > .hb-info-mark { position: absolute; right: 8px; bottom: 8px; z-index: 1; opacity: .7; }
.hb-up-cell > .hb-info-mark:not([aria-expanded="true"]):not(:hover) { color: #1d1a2c; }
.dark .hb-up-cell > .hb-info-mark:not([aria-expanded="true"]):not(:hover) { color: #f4f2fb; }
.hb-up-cell > .hb-info-mark:hover, .hb-up-cell > .hb-info-mark[aria-expanded="true"] { opacity: 1; }
.hb-up .hb-info-peeks > .hb-info-peek-at > .hb-info-peek { margin-top: 0; }
.hb-up-top { display: flex; align-items: flex-start; justify-content: space-between; }
.hb-up-top > span { display: flex; flex-direction: column; }
.hb-up-weekday { display: inline-flex; align-items: center; gap: 6px; font-size: calc(12 * var(--hb-px, 1px)); font-weight: 600; opacity: .75; }
.hb-up-source { display: inline-grid; place-items: center; width: 20px; height: 20px; border-radius: 50%;
  background: rgba(255, 255, 255, .85); color: #4a4560; }
.dark .hb-up-source { background: rgba(255, 255, 255, .14); color: #f4f2fb; }
.hb-up-day { font-size: calc(32 * var(--hb-px, 1px)); line-height: 1; font-weight: 800; letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }
.hb-up-title { margin-top: 10px; font-size: calc(14.5 * var(--hb-px, 1px)); line-height: 1.25; font-weight: 600; display: -webkit-box;
  -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; min-height: 36px; }
.hb-up-meta { margin-top: auto; padding-top: 6px; font-size: calc(12.5 * var(--hb-px, 1px)); opacity: .7; font-variant-numeric: tabular-nums; }
/* A tracked item's state: a small pill (dot + words) on a translucent ground, so the card's own colours stay. Red only
   for overdue; amber for today and soon. */
.hb-up-state { align-self: flex-start; display: inline-flex; align-items: center; gap: 5px; margin-top: 6px;
  padding: 3px 7px; border-radius: 999px; font-size: calc(11 * var(--hb-px, 1px)); line-height: 1.2; font-weight: 600;
  background: rgba(255, 255, 255, .78); }
.dark .hb-up-state { background: rgba(0, 0, 0, .32); }
.hb-up-state::before { content: ""; flex: none; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.hb-up-state-overdue { color: #c4321f; }
.hb-up-state-today, .hb-up-state-soon { color: #9a5a00; }
.dark .hb-up-state-overdue { color: #ff9a8a; }
.dark .hb-up-state-today, .dark .hb-up-state-soon { color: #ffc46b; }
/* Compact (Today): smaller cards in rows that fit the width, no sideways scroll; at most two rows. */
.hb-up-compact { display: grid; grid-template-columns: repeat(auto-fit, minmax(124px, 1fr)); gap: 8px; overflow: visible;
  padding: 0; grid-auto-rows: auto; }
.hb-up-compact .hb-up-card { min-height: 112px; padding: 10px; border-radius: 16px; }
.hb-up-compact .hb-up-day { font-size: calc(22 * var(--hb-px, 1px)); }
.hb-up-compact .hb-up-title { margin-top: 6px; font-size: calc(13 * var(--hb-px, 1px)); min-height: 0; }
.hb-up-compact .hb-up-meta { font-size: calc(11.5 * var(--hb-px, 1px)); }
/* At most 8 cards (4 at 480px or less). Only cards count: an open peek's wrapper is a child of the grid too, and
   would otherwise push the last card shown out. */
.hb-up-compact > :nth-child(n+9 of .hb-up-card, .hb-up-cell) { display: none; }
@container (max-width: 480px) {
  .hb-up-compact { grid-template-columns: 1fr 1fr; }
  .hb-up-compact > :nth-child(n+5 of .hb-up-card, .hb-up-cell) { display: none; }
}
/* The compact grid wraps, so a card's open details sit right after it, as a full-width row under the card's own row;
   dense lets the cards after it fill the rest of that row. (The grid is auto-fit: while the peek is open, a grid with
   fewer cards than fit in a row keeps its empty tracks, so those cards are narrower until it closes.) */
.hb-up-compact:has(> .hb-info-peek-at) { grid-auto-flow: row dense; }
.hb-up-compact > .hb-info-peek-at > .hb-info-peek { grid-column: 1 / -1; margin-top: 0; }
@media (prefers-reduced-motion: reduce) { .hb-up-card { transition: none; } .hb-up-card:hover { transform: none; } }
`;var Xw=`/* weather: one wide strip after Odie's Today. Big temperature | sky in place, high and tonight's low. */
.hb-blocks .hb-weather { display: flex; align-items: center; gap: 22px; padding: 16px 26px; border-radius: 22px;
  background: linear-gradient(105deg, color-mix(in srgb, #7aa7ff 22%, var(--hb-card)),
    color-mix(in srgb, #ffd66b 24%, var(--hb-card)) 100%); }
.hb-weather-temp { font-size: calc(44 * var(--hb-px, 1px)); line-height: 1; font-weight: 800; letter-spacing: -0.04em;
  font-variant-numeric: tabular-nums; }
.hb-weather-text { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.hb-weather-where { font-size: calc(16 * var(--hb-px, 1px)); font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hb-weather-range { font-size: calc(13.5 * var(--hb-px, 1px)); color: var(--hb-ink-2); }
`;var qw=`/* Widget: one authored tree of layout, content, controls, structure and embedded blocks. Everything is drawn with the
   plugin's own pieces (cards, chips, pills, the chart and table blocks) and the shared tokens; a widget carries no
   style of its own, so nothing here is written by the model. */
.hb-widget {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  padding: 14px 16px;
  border: 1px solid var(--hb-line);
  border-radius: 16px;
  background: var(--hb-card);
}
/* The gap a layout element asked for; xs through lg keep to the spacing the rest of the blocks use. */
.hb-widget-gap-xs { gap: 4px; }
.hb-widget-gap-sm { gap: 6px; }
.hb-widget-gap-md { gap: 10px; }
.hb-widget-gap-lg { gap: 14px; }
.hb-widget-stack, .hb-widget-row, .hb-widget-grid, .hb-widget-surface { display: flex; flex-direction: column; min-width: 0; }
.hb-widget-row { flex-direction: row; flex-wrap: wrap; align-items: flex-start; }
/* A row shares its width between the parts, as the block rows do; a pill or a chip keeps its own. */
.hb-widget-row > * { flex: 1 1 140px; min-width: 0; display: flex; flex-direction: column; }
.hb-widget-row > .hb-widget-button, .hb-widget-row > .hb-widget-badge { flex: 0 0 auto; }
.hb-widget-grid { display: grid; align-items: start; }
.hb-widget-grid-1 { grid-template-columns: minmax(0, 1fr); }
.hb-widget-grid-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.hb-widget-grid-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.hb-widget-grid-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
@media (max-width: 560px) {
  .hb-widget-grid-3, .hb-widget-grid-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
.hb-widget-surface {
  gap: 10px;
  padding: 14px 16px;
  border: 1px solid var(--hb-line);
  border-radius: 16px;
  background: var(--hb-card);
}
/* Content */
.hb-widget-text { min-width: 0; }
.hb-widget-tone-muted { color: var(--hb-muted); }
.hb-widget-tone-good { color: var(--hb-good); }
.hb-widget-tone-warn { color: var(--hb-warn); }
.hb-widget-tone-bad { color: var(--hb-bad); }
.hb-widget-tone-info { color: var(--hb-accent-ink); }
.hb-widget-figure { min-width: 0; padding: 2px 0; }
.hb-widget-figure-label { font-size: calc(12 * var(--hb-px, 1px)); line-height: calc(16 * var(--hb-px, 1px)); color: var(--hb-muted); }
.hb-widget-figure-value {
  font-size: calc(24 * var(--hb-px, 1px));
  line-height: calc(30 * var(--hb-px, 1px));
  font-weight: 700;
  letter-spacing: -0.01em;
  font-variant-numeric: tabular-nums;
}
.hb-widget-badge { display: flex; align-items: center; gap: 6px; }
.hb-widget-chip-bad { background: color-mix(in srgb, var(--hb-bad) 14%, transparent); color: var(--hb-bad); }
/* Controls: the shared input and range pieces, with the label and the value now on one line above. */
.hb-widget-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; padding: 6px 0; }
.hb-widget-field-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.hb-widget-label { font-size: calc(13.5 * var(--hb-px, 1px)); line-height: calc(18 * var(--hb-px, 1px)); font-weight: 600; color: var(--hb-ink-2); }
.hb-widget-value { font-size: calc(13 * var(--hb-px, 1px)); line-height: calc(18 * var(--hb-px, 1px)); color: var(--hb-muted); font-variant-numeric: tabular-nums; }
.hb-widget-check { flex-direction: row; align-items: center; gap: 8px; }
.hb-widget-check input { width: 18px; height: 18px; margin: 0; accent-color: var(--hb-accent); }
.hb-widget-button { display: flex; align-items: center; }
/* A figure the expression could not produce, or a binding that could not be evaluated: one quiet line. */
.hb-widget-note { display: block; margin: 0; font-size: calc(12 * var(--hb-px, 1px)); line-height: calc(16 * var(--hb-px, 1px)); color: var(--hb-warn); }
.hb-widget-repeat { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
`;var Vw=`/* calendar_add: one event and the button that saves it to a calendar (the pill itself is in styles/shared.css). */
.hb-cal-add {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  padding: 11px 14px;
  border-radius: 14px;
  background: var(--hb-well);
  font-size: calc(13.5 * var(--hb-px, 1px));
  line-height: calc(19 * var(--hb-px, 1px));
}
.hb-cal-add-title { font-weight: 700; color: var(--hb-ink); }
.hb-cal-add-when { color: var(--hb-accent-ink); font-weight: 600; }
.hb-cal-add-place, .hb-cal-add-note { color: var(--hb-ink-2); }
.hb-cal-add-button { margin-top: 8px; }
`;var Kw=`/* person: a round photo or initials, then the name and the role. */
.hb-person { display: flex; align-items: center; gap: 12px; min-width: 0; }
.hb-person-photo {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
  background: var(--hb-accent-soft);
  color: var(--hb-accent-ink);
  font-size: calc(14 * var(--hb-px, 1px));
  font-weight: 700;
  letter-spacing: 0.02em;
}
.hb-person-photo img { width: 100%; height: 100%; object-fit: cover; display: block; }
.hb-person-words { min-width: 0; font-size: calc(13.5 * var(--hb-px, 1px)); line-height: calc(19 * var(--hb-px, 1px)); }
.hb-person-name { font-weight: 700; color: var(--hb-ink); overflow-wrap: anywhere; }
.hb-person-name a { color: var(--hb-accent-ink); text-decoration: underline; text-underline-offset: 2px; }
.hb-person-role { color: var(--hb-ink-2); }
`;var Fw=`/* quote: the words in quotes, then the stars and "\u2014 author \xB7 source". */
.hb-quote {
  margin: 0;
  padding: 2px 0 2px 12px;
  border-left: 3px solid var(--hb-accent-soft);
  font-size: calc(13.5 * var(--hb-px, 1px));
  line-height: calc(19 * var(--hb-px, 1px));
}
.hb-quote-text { margin: 0; color: var(--hb-ink); font-style: italic; overflow-wrap: anywhere; }
.hb-quote-by {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 8px;
  margin-top: 4px;
  color: var(--hb-muted);
  font-size: calc(12.5 * var(--hb-px, 1px));
}
.hb-quote-by a { color: var(--hb-accent-ink); text-decoration: underline; text-underline-offset: 2px; }
.hb-quote-stars {
  position: relative;
  display: inline-block;
  color: var(--hb-line-strong);
  font-size: calc(13 * var(--hb-px, 1px));
  letter-spacing: 1px;
  line-height: 1;
}
.hb-quote-stars-fill {
  position: absolute;
  inset: 0 auto 0 0;
  overflow: hidden;
  white-space: nowrap;
  color: var(--hb-warn);
}
`;var Zw=`/* Details (core/info): the \u24D8 mark an item or a block with details carries, the panel it opens beside the \u24D8 on a
   wide board (direction A of mockups/popover-ux-2026-12-06.html) and the inline peek it opens under the item on a
   narrow board, or when the panel has no room (direction C). */

/* The board's panel is placed in board coordinates (InfoPanel.tsx). */
.hb-blocks { position: relative; }

/* The mark: a quiet 22px circle, accent-tinted on hover and filled while its details are open. The ::after grows
   the tap target to 40px without moving anything around it. */
.hb-info-mark {
  appearance: none;
  box-sizing: border-box;
  position: relative;
  flex: none;
  display: inline-grid;
  place-items: center;
  width: 22px;
  height: 22px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: none;
  color: var(--hb-muted);
  font: inherit;
  line-height: 0;
  vertical-align: middle;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}
.hb-info-mark::after { content: ""; position: absolute; inset: -9px; border-radius: 999px; }
.hb-info-mark:hover { background: var(--hb-accent-soft); color: var(--hb-accent-ink); }
.hb-info-mark:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: 2px; }
.hb-info-mark[aria-expanded="true"] { background: var(--hb-accent); color: var(--hb-on-accent); }

/* A block with details of its own: the mark sits in its top-right corner and the open details right under it.
   The wrapper is a column, so the block keeps filling its row cell when it sits in a row.
   --hb-info-end is how far the mark sits from the block's right edge; the words that run to that edge keep clear of it
   (end padding, below). Controls of the host own the same corner, so the mark moves left of them (checked in a
   browser against the real stylesheets):
     - the board's Expand button (and the board menu under it) sit 6px\u201334px from the board's right edge, on the first
       block's top right: the first block's mark moves to 42px;
     - the Export button (host/ExportChrome.tsx: every chart and every table, and only those) sits at its block's own
       corner, 8px\u201334px, or, for a block whose top is within 80px of the board's top (the first block, or the one
       after a short heading), slid left of Expand at 46px\u201372px (cornerOf). CSS cannot know which, so a chart's or a
       table's mark always sits at 76px, clear of both.
   A kpis row's tiles carry marks of their own in their corners, so a kpis row with details of its own makes a strip
   above the row for its mark. */
.hb-info-corner { --hb-info-end: 8px; position: relative; display: flex; flex-direction: column; min-width: 0; }
.hb-info-corner > :first-child { flex: 1 1 auto; }
.hb-info-corner > .hb-info-mark { position: absolute; top: 8px; right: var(--hb-info-end); z-index: 1; }
/* The first block, plain or inside the .hb-place box an aligned board gives it. :where() keeps this rule at the weight
   of one class, so the chart and table rule under it wins however the first block is wrapped. */
:where(.hb-blocks > .hb-slot:first-child, .hb-blocks > .hb-slot:first-child > .hb-place) > .hb-info-corner { --hb-info-end: 42px; }
.hb-info-corner:has(> :is(.hb-chart, .hb-table-card)) { --hb-info-end: 76px; }
.hb-info-corner:has(> .hb-kpis) { padding-top: 30px; }
/* Words that run to the right edge keep clear of the mark. */
.hb-blocks .hb-info-corner > .hb-callout, .hb-blocks .hb-info-corner > .hb-kpi, .hb-blocks .hb-info-corner > .hb-weather {
  padding-inline-end: calc(var(--hb-info-end) + 28px);
}
/* A chart's headline row (its title and change chip; a pie's or a bar list's title stands alone), a table's caption,
   a calculator's title and its first slider's label row. */
.hb-info-corner > .hb-chart .hb-chart-head, .hb-info-corner > .hb-chart > .hb-chart-title,
.hb-info-corner > .hb-table-card .hb-table-caption, .hb-info-corner > .hb-calc > .hb-card-title,
.hb-info-corner > .hb-calc > .hb-calc-slider:first-child .hb-calc-head { padding-inline-end: calc(var(--hb-info-end) + 14px); }
/* A table with no caption starts with its header row: the mark gets a strip of its own above it. */
.hb-info-corner > .hb-table-card:not(:has(.hb-table-caption)) { padding-top: 30px; }
/* The width caps a top-level block takes as a direct child of its slot (chart.css, calculator.css, form.css,
   simulate.css) move to the wrapper, so the mark stays on the card's own corner. */
.hb-blocks > .hb-slot > .hb-info-corner:has(> .hb-chart:not(.hb-chart-wide), > .hb-calc, > .hb-form, > .hb-sim),
.hb-blocks > .hb-slot > .hb-place > .hb-info-corner:has(> .hb-chart:not(.hb-chart-wide), > .hb-calc, > .hb-form, > .hb-sim) {
  max-width: 720px;
}
/* A placed kpis row (tokens.css) gathers its cards the same way through the wrapper. */
.hb-place.hb-place-center > .hb-info-corner > .hb-kpis,
.hb-place.hb-place-right > .hb-info-corner > .hb-kpis { grid-template-columns: repeat(auto-fit, minmax(130px, 200px)); }
.hb-place.hb-place-center > .hb-info-corner > .hb-kpis { justify-content: center; }
.hb-place.hb-place-right > .hb-info-corner > .hb-kpis { justify-content: end; }

/* The inline peek: part of the board's own flow, under its item, with a notch pointing up at it. The notch sits at
   --hb-info-notch-x across the peek: InfoPeek.tsx moves it under the \u24D8 the details belong to (22px is only where it
   stands until then). When it opens it scrolls into view (InfoPeek.tsx), stopping this far short of the chat's
   edges: the chat's composer floats over the bottom of the chat (about 55px on a phone), so its foot stays clear. */
.hb-info-peek {
  --hb-info-notch-x: 22px;
  scroll-margin: 12px 0 80px;
  position: relative;
  display: flex;
  flex-direction: column;
  margin-top: 10px;
  border: 1px solid var(--hb-line);
  border-radius: 14px;
  background: var(--hb-surface);
  color: var(--hb-ink);
  font-size: calc(14 * var(--hb-px, 1px));
  line-height: 1.45;
  text-align: start;
  cursor: auto;
  animation: hb-info-appear 0.22s var(--hb-ease-out);
}
/* An item in a strip or a grid (ItemPeek.tsx) sends its peek through a wrapper that draws no box. A sideways strip's
   open details sit once, after the strip, in this place of their own; a grid's follow their item as a row. */
.hb-info-peek-at { display: contents; }
.hb-info-peeks:empty { display: none; }
.hb-info-peek-notch {
  position: absolute;
  top: -7px;
  left: calc(var(--hb-info-notch-x) - 6px);
  width: 12px;
  height: 12px;
  transform: rotate(45deg);
  border: 1px solid var(--hb-line);
  border-right: 0;
  border-bottom: 0;
  background: var(--hb-surface);
}
.hb-info-peek > .hb-info-head { padding: 10px 8px 0 14px; }
.hb-info-peek .hb-info-title { font-size: calc(15 * var(--hb-px, 1px)); line-height: calc(21 * var(--hb-px, 1px)); }
.hb-info-peek > .hb-info-body { padding: 8px 14px 14px; }

/* The anchored panel: floats over the board beside its \u24D8, at most 560px tall (the details scroll inside it), with a
   notch on the side facing the \u24D8 at --hb-info-notch along that side. Its width (340px, or 480px with a chart or a
   table inside) and its place are set by InfoPanel.tsx. */
.hb-info-panel {
  position: absolute;
  z-index: 10;
  display: flex;
  flex-direction: column;
  max-height: min(560px, calc(100vh - 16px));
  border: 1px solid var(--hb-line-strong);
  border-radius: 16px;
  background: var(--hb-surface);
  color: var(--hb-ink);
  box-shadow: var(--hb-shadow);
  font-size: calc(14 * var(--hb-px, 1px));
  line-height: 1.45;
  text-align: start;
  cursor: auto;
}
/* While a photo (or a chart's detail) is open large from inside the panel, the panel stops being a stacking context,
   so the full-window layer stacks against the whole page rather than under the panel's own z-index. */
.hb-info-panel:has(.hb-photo-overlay, .hb-chart-detail) { z-index: auto; }
/* It slides in from its \u24D8: the animation starts once it is placed (data-side), never while it is measured. */
.hb-info-panel[data-side] { animation: hb-info-slide 0.2s var(--hb-ease-out); }
.hb-info-panel[data-side="right"] { --hb-info-from: translateX(-6px); }
.hb-info-panel[data-side="left"] { --hb-info-from: translateX(6px); }
.hb-info-panel[data-side="below"] { --hb-info-from: translateY(-6px); }
.hb-info-panel[data-side="above"] { --hb-info-from: translateY(6px); }
.hb-info-panel-notch {
  position: absolute;
  width: 12px;
  height: 12px;
  border: 1px solid var(--hb-line-strong);
  border-top: 0;
  border-right: 0;
  background: var(--hb-surface);
}
.hb-info-panel[data-side="right"] > .hb-info-panel-notch {
  left: -7px; top: calc(var(--hb-info-notch) - 6px);
  transform: rotate(45deg);
}
.hb-info-panel[data-side="left"] > .hb-info-panel-notch {
  right: -7px; top: calc(var(--hb-info-notch) - 6px);
  transform: rotate(225deg);
}
.hb-info-panel[data-side="below"] > .hb-info-panel-notch {
  top: -7px; left: calc(var(--hb-info-notch) - 6px);
  transform: rotate(135deg);
}
.hb-info-panel[data-side="above"] > .hb-info-panel-notch {
  bottom: -7px; left: calc(var(--hb-info-notch) - 6px);
  transform: rotate(-45deg);
}
.hb-info-panel > .hb-info-head { align-items: flex-start; padding: 14px 12px 0 16px; }
.hb-info-panel .hb-info-title { font-size: calc(16 * var(--hb-px, 1px)); line-height: calc(22 * var(--hb-px, 1px)); }
.hb-info-panel > .hb-info-body {
  min-height: 0;
  padding: 12px 16px 16px;
  overflow-y: auto;
  overscroll-behavior: contain;
}

/* What the peek and the panel share: the head (title, the item's time or place, \u2715) and the body. The title takes
   focus only by script, when the panel opens. */
.hb-info-head { flex: none; display: flex; align-items: center; gap: 6px; }
.hb-info-heading { flex: 1; min-width: 0; }
.hb-info-title { font-weight: 700; letter-spacing: -0.01em; }
.hb-info-title:focus { outline: none; }
.hb-info-meta { margin-top: 1px; font-size: calc(12.5 * var(--hb-px, 1px)); color: var(--hb-muted); font-variant-numeric: tabular-nums; }
.hb-info-close {
  appearance: none;
  box-sizing: border-box;
  flex: none;
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: none;
  color: var(--hb-muted);
  cursor: pointer;
}
.hb-info-close:hover { background: var(--hb-well); color: var(--hb-ink); }
.hb-info-close:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: 1px; }
.hb-info-body { display: flex; flex-direction: column; gap: 12px; min-width: 0; }

/* Details laid out by GenUI (InfoContent.tsx): the collage, the captions line, the facts list and the action row.
   The peek's body is .hb-info-compact: photos two side by side, tighter facts, buttons full width. */

/* The collage: one large photo and two small beside it (direction A), or two side by side in the peek (C). Over a
   photo, words are white on a dark fade whatever the theme, as on the images block's own strip and overlay. */
.hb-collage {
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr);
  grid-template-rows: repeat(2, minmax(0, 1fr));
  gap: 6px;
  height: 156px;
}
.hb-collage-3 > :first-child { grid-row: 1 / 3; }
.hb-collage-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: minmax(0, 1fr); }
.hb-collage-1 { grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); height: 176px; }
.hb-collage-compact { height: 116px; }
.hb-collage-compact.hb-collage-1 { height: 150px; }
.hb-collage-tile {
  appearance: none;
  position: relative;
  display: block;
  min-width: 0;
  min-height: 0;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 12px;
  overflow: hidden;
  background: var(--hb-well);
  color: #fff;
  font: inherit;
  text-align: start;
  cursor: zoom-in;
}
.hb-collage-tile:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: 2px; }
.hb-collage-tile img { display: block; width: 100%; height: 100%; object-fit: cover; }
.hb-collage-text {
  position: absolute;
  inset: auto 0 0;
  display: flex;
  flex-direction: column;
  padding: 18px 8px 6px;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.55));
  font-size: calc(11 * var(--hb-px, 1px));
  line-height: calc(14 * var(--hb-px, 1px));
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.45);
}
.hb-collage-caption, .hb-collage-source { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hb-collage-caption { font-weight: 600; }
.hb-collage-source { font-size: calc(10 * var(--hb-px, 1px)); opacity: 0.8; }
.hb-collage-more {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(0, 0, 0, 0.45);
  font-size: calc(18 * var(--hb-px, 1px));
  font-weight: 700;
  letter-spacing: -0.01em;
}

/* Opened out ("+N" tapped): every photo in an even grid, three across (two in the peek), and the way back under it. */
.hb-collage-all { height: auto; grid-template-columns: repeat(3, minmax(0, 1fr)); grid-template-rows: none; }
.hb-collage-all > .hb-collage-tile { height: 96px; }
.hb-collage-all.hb-collage-compact { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.hb-collage-all.hb-collage-compact > .hb-collage-tile { height: 104px; }
.hb-collage-fewer {
  appearance: none;
  grid-column: 1 / -1;
  justify-self: start;
  align-self: start;
  margin: 0;
  padding: 2px 0;
  border: 0;
  background: none;
  color: var(--hb-accent-ink);
  font: inherit;
  font-size: calc(12.5 * var(--hb-px, 1px));
  font-weight: 600;
  cursor: pointer;
}
.hb-collage-fewer:hover { text-decoration: underline; text-underline-offset: 3px; }
.hb-collage-fewer:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: 2px; border-radius: 4px; }

/* Photos the host doesn't load leave their captions behind, as one quiet line. */
/* :is(.hb-blocks, .hb-tag) p.x outranks the Desktop rule font-size: inherit on every p, li, blockquote and pre
   in a reply (0,2,0), so a block keeps its own paragraph size there; .x alone still draws it anywhere else. */
.hb-info-captions, :is(.hb-blocks, .hb-tag) p.hb-info-captions { margin: 0; font-size: calc(12.5 * var(--hb-px, 1px)); line-height: calc(17 * var(--hb-px, 1px)); color: var(--hb-muted); }

/* The facts list: a quiet label and its value per line, hairlines between, labels in one column. */
.hb-info-facts {
  display: grid;
  grid-template-columns: fit-content(45%) minmax(0, 1fr);
  margin: 0;
  font-size: calc(13 * var(--hb-px, 1px));
  line-height: calc(18 * var(--hb-px, 1px));
}
.hb-info-fact { display: contents; }
/* (margin: 0 because the chat around a board gives a bare dt a top margin, which would drop each label below its
   value; tests/test_info_layout.py, TestFactsInTheHostChat.) */
.hb-info-facts dt { margin: 0; padding: 6px 14px 6px 0; font-weight: 500; color: var(--hb-muted); }
.hb-info-facts dd {
  margin: 0;
  padding: 6px 0;
  color: var(--hb-ink);
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
.hb-info-fact + .hb-info-fact > dt,
.hb-info-fact + .hb-info-fact > dd { border-top: 1px solid var(--hb-line); }
.hb-info-compact .hb-info-facts { font-size: calc(12.5 * var(--hb-px, 1px)); line-height: calc(17 * var(--hb-px, 1px)); }
.hb-info-compact .hb-info-facts dt { padding: 3px 12px 3px 0; }
.hb-info-compact .hb-info-facts dd { padding: 3px 0; }

/* The action row: the links, buttons and calendar_add the details end with, on one line that wraps. A calendar_add
   card takes a line of its own. In the peek every button is full width, one under the other. */
.hb-info-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; }
.hb-info-actions > * { min-width: 0; }
.hb-info-actions > .hb-cal-add { flex-basis: 100%; }
.hb-info-actions .hb-link a { min-height: 36px; }
.hb-info-compact .hb-info-actions { flex-direction: column; align-items: stretch; gap: 8px; }
/* (A link line's box may be display: contents, host/blockTag.css, so its own link is centred too.) */
.hb-info-compact .hb-info-actions > .hb-link,
.hb-info-compact .hb-info-actions > .hb-link > a { align-self: center; }
.hb-info-compact .hb-info-actions .hb-pill { width: 100%; justify-content: center; }

@keyframes hb-info-appear { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }
@keyframes hb-info-slide { from { opacity: 0; transform: var(--hb-info-from, none); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) {
  .hb-info-mark { transition: none; }
  .hb-info-peek, .hb-info-panel[data-side] { animation: none; }
}
`;var Qw=`/* The Today page: an assembled dashboard. Only its header is the page's own; everything under it is catalog blocks. */
.hb-dash { box-sizing: border-box; height: 100%; overflow-y: auto; padding: 28px clamp(16px, 4vw, 40px) 48px;
  background: var(--hb-surface); color: var(--hb-ink); }
/* The page takes the whole window: no chat-column cap on it or the board inside it. */
.hb-blocks.hb-dash, .hb-dash > .hb-blocks { max-width: none; }
.hb-dash-head { margin-bottom: 18px; }
.hb-dash-date { font-size: calc(13 * var(--hb-px, 1px)); font-weight: 600; color: var(--hb-muted); }
.hb-dash-head h1 { margin: 6px 0 0; font-size: clamp(28px, 4vw, 36px); line-height: 1.12; font-weight: 700;
  letter-spacing: -0.025em; }
.hb-dash-sub { color: var(--hb-muted); }
/* On the Today page, a row of numbers spans the page's width; in chat it keeps its compact 200px cards. */
.hb-dash .hb-kpis { grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); }
/* A lone number (one stock's price) stays a card, not a banner. */
.hb-dash .hb-kpis:has(> :only-child) { grid-template-columns: minmax(150px, 320px); }
/* A designed page's snapshot line under the header: label \xB7 updated 09:12 \xB7 (why it failed) \xB7 \u21BB Refresh. */
.hb-refresh { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; margin: -6px 0 16px; font-size: calc(13 * var(--hb-px, 1px));
  color: var(--hb-muted); }
.hb-refresh-label { font-weight: 700; color: var(--hb-ink-2); }
.hb-refresh-error { color: var(--hb-warn, #b7791f); }
.hb-refresh-button { all: unset; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; height: 28px;
  padding: 0 12px; border-radius: 99px; border: 1px solid var(--hb-line); color: var(--hb-ink); font-weight: 600; }
.hb-refresh-button:disabled { cursor: default; opacity: .6; }
.hb-refresh-button:focus-visible { outline: 2px solid var(--hb-accent); outline-offset: 2px; }
`;var Pw=`/* The \u2726 button in the message box and its list (prompts/). It sits in Hermes's own composer, so it wears Hermes's own
   look: the button copies the composer's ghost icon buttons (control-classes.ts: GHOST_ICON_BTN) and the panel copies
   the app's floating menus (components/ui/menu.ts: menuSurfaceClass, menuItemClass), through the same CSS variables,
   with fallbacks for older hosts and pages outside Hermes. */
.hb-prompts-anchor {
  --hb-pr-ink: var(--foreground, var(--color-foreground, #1f2328));
  --hb-pr-muted: var(--ui-text-tertiary, color-mix(in srgb, var(--hb-pr-ink) 54%, transparent));
  --hb-pr-line: var(--ui-stroke-secondary, color-mix(in srgb, var(--hb-pr-ink) 14%, transparent));
  --hb-pr-row-hover: var(--ui-control-active-background, color-mix(in srgb, var(--hb-pr-ink) 7%, transparent));
  --hb-pr-accent: var(--ui-accent, var(--theme-primary, #2f6fed));
  --hb-pr-danger: var(--ui-danger, var(--dt-destructive, #b42318));
  --hb-pr-surface: var(--ui-bg-elevated, var(--popover, var(--background, Canvas)));
  --hb-pr-radius: var(--radius-md, 0.375rem);
  /* The theme's field colour. Hermes's older --ui-bg-input is #fcfcfc in the dark theme too, which left the blanks
     and the prompt box white, their light text hard to read. */
  --hb-pr-field: var(--portal-surface-field, var(--ui-bg-input, var(--background, Canvas)));
  display: inline-flex;
  color: var(--hb-pr-ink);
  font-family: var(--dt-font-sans, inherit);
}
.hb-prompts-anchor button { font: inherit; color: inherit; background: none; border: 0; cursor: pointer; margin: 0;
  padding: 0; }
.hb-prompts-anchor button:disabled { opacity: 0.5; cursor: default; }
.hb-prompts-anchor button:focus-visible { outline: 2px solid var(--hb-pr-accent); outline-offset: 1px; }

/* The button: the same box, icon size, muted colour and hover as the mic beside it. The accent only while the list is
   open, or for the one turn. */
.hb-prompts-anchor .hb-pr-spark {
  width: var(--composer-control-size, 1.5rem); height: var(--composer-control-size, 1.5rem); flex: none;
  display: inline-flex; align-items: center; justify-content: center; border-radius: var(--hb-pr-radius);
  color: var(--hb-pr-muted);
}
.hb-prompts-anchor .hb-pr-spark:hover {
  background: var(--chrome-action-hover, var(--ui-control-hover-background, var(--hb-pr-row-hover)));
  color: var(--hb-pr-ink);
}
.hb-prompts-anchor .hb-pr-spark.hb-pr-on,
.hb-prompts-anchor .hb-pr-spark.hb-pr-on:hover {
  background: color-mix(in srgb, var(--hb-pr-accent) 10%, transparent); color: var(--hb-pr-accent);
}
/* A phone: Hermes widens --composer-control-size to 2.75rem itself; this is only for hosts that don't. */
.hb-prompts-anchor .hb-pr-spark.hb-pr-narrow { min-width: 2.5rem; min-height: 2.5rem; }
.hb-pr-glyph { width: 0.875rem; height: 0.875rem; fill: currentColor; display: block; }
/* The turn: only the middle and end frames are given, so the start is the button's own look, and with no fill mode
   nothing of it stays once it ends or is cut short (PromptButton also drops the class after 1s). */
@keyframes hb-pr-turn {
  40% { color: var(--hb-pr-accent); }
  70% { color: var(--hb-pr-accent); }
  to { transform: rotate(360deg); }
}
.hb-pr-glyph.hb-pr-spin {
  animation: hb-pr-turn 0.8s var(--hb-ease-out, cubic-bezier(0.2, 0.8, 0.2, 1)) 1 none;
}
/* The same turn under a second name: a tap mid-turn switches to it, and a new name starts the turn over. */
@keyframes hb-pr-turn-again {
  40% { color: var(--hb-pr-accent); }
  70% { color: var(--hb-pr-accent); }
  to { transform: rotate(360deg); }
}
.hb-pr-glyph.hb-pr-spin.hb-pr-again { animation-name: hb-pr-turn-again; }
/* With a mouse, the \u2726 turns and takes the accent as the pointer comes onto it ("you're looking at me"); a tap or click
   turns it too (PromptButton). Not on touch screens, where :hover sticks after a tap. */
@media (hover: hover) and (pointer: fine) {
  .hb-prompts-anchor .hb-pr-spark:hover { color: var(--hb-pr-accent); }
  .hb-prompts-anchor .hb-pr-spark:hover .hb-pr-glyph {
    animation: hb-pr-turn 0.8s var(--hb-ease-out, cubic-bezier(0.2, 0.8, 0.2, 1)) 1 none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .hb-pr-glyph.hb-pr-spin, .hb-pr-glyph.hb-pr-spin.hb-pr-again, .hb-prompts-anchor .hb-pr-spark:hover .hb-pr-glyph {
    animation: none;
  }
}

/* The panel above the button (placed in PromptButton.tsx), or a bottom sheet on a phone: the app's menu surface. */
.hb-pr-panel {
  position: fixed; z-index: 60; display: flex; flex-direction: column; overflow: hidden; outline: none; padding: 0;
  border: 1px solid var(--hb-pr-line); border-radius: var(--radius-lg, 0.5rem);
  background: color-mix(in srgb, var(--hb-pr-surface) 96%, transparent);
  -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px);
  color: var(--color-popover-foreground, var(--hb-pr-ink));
  box-shadow: var(--shadow-md, 0 4px 16px rgba(0, 0, 0, 0.08), 0 16px 32px -24px rgba(0, 0, 0, 0.18));
  font-size: var(--conversation-text-font-size, 0.875rem); text-align: left;
}
/* The panel renders inside the composer's actions slot, so the Webapp's rule that centres composer buttons in the
   message-box row (margin-block on every \`button\` there, very specific) hits our list buttons too and makes the rows
   overlap. Nothing inside the panel belongs to that row. */
.hb-pr-panel button { margin-block: 0 !important; }
/* The sheet keeps one height, so it doesn't jump between the list and a row's screen. Its bottom padding keeps the
   rows and the sticky bar clear of the home indicator. */
.hb-pr-panel.hb-pr-sheet {
  width: 100vw; height: 72vh; border-radius: var(--radius-xl, 1rem) var(--radius-xl, 1rem) 0 0;
  border-width: 1px 0 0; padding: 0 0 env(safe-area-inset-bottom, 0px);
}
/* Plugins get no portals, so the sheet lives inside the message box's own layer, and the Webapp's coloured edge
   line under the box (a higher layer) would cut across the sheet's first row. Hide that line while the sheet is open;
   where there is no such line, this matches nothing. */
body:has(.hb-pr-sheet) .portal-composer-edge { visibility: hidden; }
.hb-pr-scrim { position: fixed; z-index: 59; width: 100vw; height: 100vh; background: rgba(0, 0, 0, 0.4); }

/* The phone sheet in the app's page layer (host/pageLayer.tsx). A real iPhone cut the in-box sheet down to the message
   box, so the sheet goes into the app's own dialog, drawn at page level with its own dim. The dialog's centred box
   becomes a tall bottom sheet: a strip of the dimmed chat stays above it, to show where you are and to tap closed.
   The app styles its box with utility classes in a cascade layer, and under 640px wide makes every dialog the whole
   window with a rule of four attributes and classes (portal-floating.css). This selector is one stronger, so the \u2726
   sheet keeps its own shape without !important; other dialogs are untouched. */
:root:root [data-slot="dialog-content"].hb-pr-layer:not([data-variant]) {
  inset: auto 0 0 0; translate: none; transform: none; animation: hb-pr-rise 0.22s cubic-bezier(0.2, 0.8, 0.2, 1);
  width: 100%; max-width: none; height: 88dvh; max-height: calc(100dvh - env(safe-area-inset-top, 0px) - 44px);
  padding: 0; overflow: hidden; border-width: 1px 0 0;
  border-radius: var(--radius-xl, 1rem) var(--radius-xl, 1rem) 0 0;
  --dialog-body-padding: 0; --dialog-max-h: 100dvh;
}
.hb-pr-layer > :has(> .hb-pr-paged) { display: flex; flex-direction: column; flex: 1; min-height: 0; padding: 0;
  overflow: hidden; }
@keyframes hb-pr-rise { from { transform: translateY(100%); } }
@media (prefers-reduced-motion: reduce) {
  :root:root [data-slot="dialog-content"].hb-pr-layer:not([data-variant]) { animation: none; }
}
/* The sheet inside it carries the \u2726 list's own variables (the anchor class), so it looks the same out of the box. */
.hb-pr-panel.hb-pr-sheet.hb-pr-paged {
  position: relative; inset: auto; display: flex; flex: 1; min-height: 0; width: 100%; height: auto;
  border: 0; border-radius: inherit; box-shadow: none; background: var(--hb-pr-surface);
  -webkit-backdrop-filter: none; backdrop-filter: none; padding: 0 0 env(safe-area-inset-bottom, 0px);
}
/* A grab pill, as a cue only: the dim above and \u2715 close it. */
.hb-pr-paged::before { content: ""; flex: none; width: 36px; height: 4px; margin: 8px auto 2px; border-radius: 2px;
  background: var(--hb-pr-line); }
.hb-pr-paged .hb-pr-list, .hb-pr-paged .hb-pr-scroll { overscroll-behavior: contain; }
.hb-pr-paged .hb-pr-tablist { display: flex; flex: 1; }
.hb-prompts-anchor.hb-pr-paged .hb-pr-narrow .hb-pr-tab { flex: 1; height: 2.25rem; }
.hb-prompts-anchor.hb-pr-paged .hb-pr-narrow .hb-pr-icon { width: 2.75rem; height: 2.75rem; }
.hb-pr-paged .hb-pr-narrow .hb-pr-row { min-height: 60px; gap: 12px; }
.hb-pr-paged .hb-pr-narrow .hb-pr-glyph-box { width: 36px; height: 36px; font-size: 16px; }
.hb-pr-paged .hb-pr-narrow .hb-pr-phead b { font-size: 1.0625rem; }
.hb-pr-paged .hb-pr-narrow .hb-pr-scroll { padding: 4px 16px 16px; }
.hb-pr-paged .hb-pr-narrow .hb-pr-fold summary { min-height: 44px; }
.hb-pr-paged .hb-pr-narrow .hb-pr-bar { padding: 10px 16px; }
.hb-prompts-anchor.hb-pr-paged .hb-pr-narrow .hb-pr-bar .hb-pr-btn { height: 3rem; font-size: 1rem;
  border-radius: 0.625rem; }
.hb-prompts-anchor.hb-pr-paged .hb-pr-narrow .hb-pr-bar .hb-pr-primary { flex: 1.6; }

.hb-prompts { position: relative; display: flex; flex-direction: column; min-height: 0; flex: 1; font-size: 0.75rem;
  line-height: 1.4; }

/* Tabs: the app's segmented tab list (components/ui/tabs.tsx), made compact, over a hairline. */
.hb-pr-tabs { display: flex; align-items: center; gap: 4px; padding: 6px 6px 6px 8px; flex: none;
  border-bottom: 1px solid var(--hb-pr-line); }
.hb-pr-tablist { display: inline-flex; align-items: center; gap: 2px; padding: 2px; border-radius: var(--radius-lg, 0.5rem);
  background: var(--color-muted, var(--dt-muted, color-mix(in srgb, var(--hb-pr-ink) 6%, transparent))); }
.hb-prompts-anchor .hb-pr-tab {
  height: 1.375rem; padding: 0 10px; border-radius: var(--hb-pr-radius); font-weight: 500; white-space: nowrap;
  color: var(--color-muted-foreground, var(--hb-pr-muted));
}
.hb-prompts-anchor .hb-pr-tab[aria-selected="true"] {
  background: var(--background, Canvas); color: var(--hb-pr-ink);
  box-shadow: var(--shadow-xs, 0 1px 2px rgba(0, 0, 0, 0.05));
}
.hb-pr-count { margin-left: 5px; color: var(--hb-pr-muted); }
.hb-pr-grow { flex: 1; }
.hb-prompts-anchor .hb-pr-icon {
  width: var(--composer-control-size, 1.5rem); height: var(--composer-control-size, 1.5rem); flex: none;
  display: inline-flex; align-items: center; justify-content: center; border-radius: var(--hb-pr-radius);
  color: var(--hb-pr-muted); font-size: 1rem; line-height: 1;
}
.hb-prompts-anchor .hb-pr-icon:hover:not(:disabled) {
  background: var(--chrome-action-hover, var(--ui-control-hover-background, var(--hb-pr-row-hover)));
  color: var(--hb-pr-ink);
}

/* Two panes: the rows, a hairline, the selected row's preview. */
.hb-pr-body { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0, 232px) minmax(0, 1fr);
  grid-template-rows: minmax(0, 1fr); }
.hb-pr-left { min-height: 0; display: flex; flex-direction: column; border-right: 1px solid var(--hb-pr-line); }
.hb-pr-pane { min-height: 0; display: flex; flex-direction: column; }
.hb-pr-scroll { flex: 1; min-height: 0; overflow-y: auto; scrollbar-width: thin; padding: 12px 14px;
  display: flex; flex-direction: column; gap: 10px; }

/* Rows: glyph, bold title, one muted line of the blocks it draws. Only the selected row is lit (hover selects): no
   :hover or :focus-within highlight of its own, so two rows never light at once. */
.hb-pr-list { flex: 1; min-height: 0; overflow-y: auto; scrollbar-width: thin; padding: 4px; outline: none; }
.hb-pr-row { display: flex; align-items: flex-start; gap: 10px; padding: 7px 8px; border-radius: var(--hb-pr-radius);
  cursor: pointer; user-select: none; }
.hb-pr-row[aria-selected="true"] { background: var(--hb-pr-row-hover); }
.hb-pr-list:focus-visible .hb-pr-row[aria-selected="true"] { box-shadow: inset 0 0 0 1.5px var(--hb-pr-accent); }
/* One pane (a phone) has no preview to follow the selection, so the first row would only look pressed: there the tint
   is for the keyboard, and a tap shows its own. */
.hb-pr-onepane .hb-pr-list:not(:focus-visible) .hb-pr-row[aria-selected="true"] { background: none; }
.hb-pr-onepane .hb-pr-row:active { background: var(--hb-pr-row-hover); }
.hb-pr-glyph-box { width: 26px; height: 26px; flex: none; margin-top: 1px; display: grid; place-items: center;
  border-radius: var(--hb-pr-radius); font-size: 13px; color: var(--hb-pr-accent);
  background: color-mix(in srgb, var(--hb-pr-accent) 10%, transparent); }
.hb-pr-rowtext { display: flex; flex-direction: column; min-width: 0; }
.hb-pr-title { font-weight: 600; font-size: 0.78rem; line-height: 1.3; overflow: hidden; text-overflow: ellipsis;
  white-space: nowrap; }
.hb-pr-sub { font-size: 0.6875rem; color: var(--hb-pr-muted); line-height: 1.35; margin-top: 1px;
  display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden; }

/* The preview: title and block count, the blanks as fields, the sketch, the full prompt folded. */
.hb-pr-phead { display: flex; align-items: baseline; gap: 8px; min-width: 0; }
.hb-pr-phead b { font-size: 0.875rem; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hb-pr-phead span { font-size: 0.6875rem; color: var(--hb-pr-muted); white-space: nowrap; }
.hb-pr-fields { display: flex; flex-wrap: wrap; gap: 6px; }
.hb-pr-field { display: inline-flex; align-items: stretch; max-width: 100%; overflow: hidden; cursor: text;
  border: 1px solid var(--hb-pr-line); border-radius: var(--hb-pr-radius); font-size: 0.72rem;
  background: var(--hb-pr-field); }
.hb-pr-field:focus-within { border-color: var(--hb-pr-accent); }
.hb-pr-flabel { padding: 3px 7px; color: var(--hb-pr-muted); white-space: nowrap; border-right: 1px solid var(--hb-pr-line);
  background: color-mix(in srgb, var(--hb-pr-ink) 3%, transparent); }
.hb-pr-field input { min-width: 3ch; max-width: 100%; border: 0; outline: 0; margin: 0; padding: 3px 7px; font: inherit;
  font-weight: 500; color: var(--hb-pr-accent); background: none; }
.hb-pr-blank { color: var(--hb-pr-accent); font-weight: 500; }
.hb-pr-fold summary { cursor: pointer; color: var(--hb-pr-muted); font-size: 0.72rem; list-style: none; width: max-content; }
.hb-pr-fold summary::-webkit-details-marker { display: none; }
.hb-pr-fold summary::before { content: "\u25B8 "; }
.hb-pr-fold[open] summary::before { content: "\u25BE "; }
.hb-pr-full { white-space: pre-wrap; overflow-wrap: anywhere; margin-top: 6px; padding: 8px 10px; font-size: 0.72rem;
  line-height: 1.5; border: 1px solid var(--hb-pr-line); border-radius: var(--hb-pr-radius);
  background: color-mix(in srgb, var(--hb-pr-ink) 3%, transparent); }

/* The action bar, pinned to the bottom of the preview (and of a row's screen in one pane). */
.hb-pr-bar { flex: none; display: flex; align-items: center; gap: 6px; padding: 8px 14px;
  border-top: 1px solid var(--hb-pr-line); }
.hb-pr-ask { color: var(--hb-pr-muted); }
.hb-pr-use kbd { margin-left: 6px; font: inherit; font-size: 0.625rem; opacity: 0.6; }

.hb-pr-empty { padding: 16px 12px 12px; text-align: center; color: var(--hb-pr-muted); }
.hb-pr-empty .hb-pr-btn { margin-top: 10px; }
.hb-prompts-anchor .hb-pr-btn {
  height: 1.625rem; padding: 0 12px; border-radius: var(--hb-pr-radius); border: 1px solid var(--hb-pr-line); flex: none;
  font-weight: 500; display: inline-flex; align-items: center; justify-content: center;
}
.hb-prompts-anchor .hb-pr-btn:hover:not(:disabled) { background: var(--hb-pr-row-hover); }
.hb-prompts-anchor .hb-pr-primary { background: var(--hb-pr-ink); border-color: var(--hb-pr-ink);
  color: var(--background, Canvas); }
.hb-prompts-anchor .hb-pr-primary:hover:not(:disabled) {
  background: color-mix(in srgb, var(--hb-pr-ink) 90%, transparent);
}
.hb-prompts-anchor .hb-pr-danger { border-color: var(--hb-pr-danger); color: var(--hb-pr-danger); }
.hb-pr-error { padding: 4px 14px; color: var(--hb-pr-danger); }

/* The paste box: the preview pane on a wide window, its own screen in one pane. */
.hb-pr-paste { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.hb-pr-addhead { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 12px 14px 4px; }
.hb-pr-box { flex: 1; min-height: 6rem; margin: 6px 14px; resize: none; padding: 8px 10px; font: inherit;
  border-radius: var(--hb-pr-radius); color: var(--hb-pr-ink); background: var(--hb-pr-field);
  border: 1px solid var(--hb-pr-line); }
.hb-pr-box:focus { border-color: var(--hb-pr-accent); outline: none; }
.hb-pr-hint { flex: 1; color: var(--hb-pr-muted); }
.hb-pr-hint kbd { font: 0.6875rem ui-monospace, Menlo, monospace; padding: 0 4px; border: 1px solid var(--hb-pr-line);
  border-radius: 4px; }

/* One pane: the rows fill the panel; a row's screen (or the paste screen) slides over them from the right. */
.hb-pr-under { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.hb-pr-screen { position: absolute; inset: 0; z-index: 1; display: flex; flex-direction: column; outline: none;
  background: var(--hb-pr-surface); animation: hb-pr-slide 0.22s var(--hb-ease-out, cubic-bezier(0.2, 0.8, 0.2, 1)); }
@keyframes hb-pr-slide { from { transform: translateX(100%); } }
@media (prefers-reduced-motion: reduce) { .hb-pr-screen { animation: none; } }
.hb-pr-dhead { flex: none; display: flex; align-items: center; gap: 4px; padding: 6px 8px; min-width: 0; }
.hb-prompts-anchor .hb-pr-back { font-size: 1.25rem; }
.hb-pr-onepane .hb-pr-scroll { padding-top: 4px; }

/* A phone: rows at least 44px with room for two lines of blocks, targets of 40px or more, 16px in the fields and
   the box so the browser does not zoom in. */
.hb-pr-narrow { font-size: 0.875rem; }
.hb-pr-narrow .hb-pr-tabs { border-bottom: 0; padding: 8px 8px 4px 10px; }
.hb-prompts-anchor .hb-pr-narrow .hb-pr-tab { height: 2.5rem; padding: 0 14px; }
.hb-prompts-anchor .hb-pr-narrow .hb-pr-icon { width: 2.5rem; height: 2.5rem; }
.hb-prompts-anchor .hb-pr-narrow .hb-pr-btn { height: 2.5rem; padding: 0 14px; }
.hb-pr-narrow .hb-pr-list { padding: 0 8px 8px; }
.hb-pr-narrow .hb-pr-row { min-height: 44px; padding: 10px 8px; align-items: center; }
.hb-pr-narrow .hb-pr-glyph-box { width: 32px; height: 32px; font-size: 15px; }
.hb-pr-narrow .hb-pr-title { font-size: 0.9375rem; }
.hb-pr-narrow .hb-pr-sub { font-size: 0.75rem; -webkit-line-clamp: 2; }
.hb-pr-narrow .hb-pr-phead b { font-size: 1rem; }
.hb-pr-narrow .hb-pr-field { font-size: 0.875rem; }
.hb-pr-narrow .hb-pr-field input { font-size: 16px; padding: 9px 8px; }
.hb-pr-narrow .hb-pr-flabel { display: flex; align-items: center; padding: 0 8px; }
.hb-pr-narrow .hb-pr-fold summary { display: flex; align-items: center; min-height: 40px; font-size: 0.8125rem; }
.hb-pr-narrow .hb-pr-full { font-size: 0.8125rem; }
.hb-pr-narrow .hb-pr-bar { gap: 8px; padding: 10px 14px; }
.hb-prompts-anchor .hb-pr-narrow .hb-pr-bar .hb-pr-btn { flex: 1; height: 2.75rem; border-radius: var(--radius-lg, 0.5rem); }
.hb-pr-narrow .hb-pr-bar .hb-pr-grow { display: none; }
.hb-pr-narrow .hb-pr-addhead { padding: 8px 10px; }
.hb-pr-narrow .hb-pr-box { font-size: 16px; }

/* The sketch: one plain shape per block, in the text colour at low strength and the accent, so it reads on light
   and dark themes alike. Hover a shape for its name. */
.hb-pr-sketch {
  --sk: color-mix(in srgb, currentColor 9%, transparent);
  --sk2: color-mix(in srgb, currentColor 18%, transparent);
  --ska: color-mix(in srgb, var(--hb-pr-accent) 28%, transparent);
  --skb: color-mix(in srgb, var(--hb-pr-accent) 62%, transparent);
  display: flex; flex-direction: column; gap: 6px; padding: 8px; border: 1px solid var(--hb-pr-line);
  border-radius: var(--radius-lg, 0.5rem); background: color-mix(in srgb, currentColor 2%, transparent);
}
.hb-pr-sketch i { display: block; font-style: normal; }
.hb-pr-sb { position: relative; border-radius: 6px; transition: box-shadow 0.15s; }
.hb-pr-sb:hover { box-shadow: 0 0 0 1.5px var(--hb-pr-accent); }
.hb-pr-sb:hover::after { content: attr(data-name); position: absolute; right: 4px; top: -9px; z-index: 2;
  padding: 1px 5px; border-radius: 4px; font-size: 0.6rem; white-space: nowrap; pointer-events: none;
  background: var(--hb-pr-accent); color: var(--background, Canvas); }
.hb-pr-sk-strip { display: flex; gap: 3px; }
.hb-pr-sk-strip i { flex: 1; height: 26px; border-radius: 4px; background: var(--sk); position: relative; }
.hb-pr-sk-strip i::after { content: ""; position: absolute; right: 3px; top: 3px; width: 5px; height: 5px;
  border-radius: 50%; background: var(--sk2); }
.hb-pr-sk-cal { display: grid; grid-template-columns: repeat(8, 1fr); gap: 2px; }
.hb-pr-sk-cal i { height: 7px; border-radius: 2px; background: var(--sk); }
.hb-pr-sk-cal i.on { background: var(--ska); }
.hb-pr-sk-tabs { display: flex; gap: 3px; }
.hb-pr-sk-tabs i { width: 34px; height: 8px; border-radius: 3px; background: var(--sk); }
.hb-pr-sk-tabs i:first-child { background: var(--sk2); }
.hb-pr-sk-tl { display: flex; flex-direction: column; gap: 3px; margin: 5px 0 0 3px; padding-left: 9px;
  border-left: 2px solid var(--sk); }
.hb-pr-sk-tl i { height: 7px; border-radius: 2px; background: var(--sk); position: relative; }
.hb-pr-sk-tl i::before { content: ""; position: absolute; left: -13px; top: 0; width: 7px; height: 7px;
  border-radius: 50%; background: var(--sk2); }
.hb-pr-sk-tbl { display: flex; flex-direction: column; gap: 2px; }
.hb-pr-sk-tbl i { height: 7px; border-radius: 2px; background: var(--sk); }
.hb-pr-sk-tbl i:first-child { background: var(--sk2); }
.hb-pr-sk-svg { display: block; width: 100%; height: 46px; }
.hb-pr-sk-svg.hb-pr-sk-short { height: 24px; }
.hb-pr-sk-stroke { fill: none; stroke: var(--skb); stroke-width: 2; vector-effect: non-scaling-stroke; }
.hb-pr-sk-axis { stroke: var(--sk2); vector-effect: non-scaling-stroke; }
.hb-pr-sk-fill { fill: var(--sk2); }
.hb-pr-sk-hot { fill: var(--skb); }
.hb-pr-sk-btns { display: flex; gap: 4px; }
.hb-pr-sk-btns i { width: 58px; height: 12px; border-radius: 999px; border: 1.5px solid var(--sk2); }
.hb-pr-sk-kp { display: grid; grid-template-columns: repeat(4, 1fr); gap: 3px; }
.hb-pr-sk-kp i { height: 22px; border-radius: 4px; background: var(--sk); }
.hb-pr-sk-call { height: 14px; border-radius: 5px; background: color-mix(in srgb, var(--hb-pr-accent) 14%, transparent);
  border-left: 3px solid var(--hb-pr-accent); }
.hb-pr-sk-wx { height: 20px; border-radius: 5px; background: linear-gradient(90deg, var(--ska), var(--sk)); }
.hb-pr-sk-flow { display: flex; align-items: center; gap: 3px; }
.hb-pr-sk-flow i { flex: 1; height: 14px; border-radius: 4px; background: var(--sk); }
.hb-pr-sk-flow b { font-size: 9px; font-weight: 400; color: var(--sk2); }
.hb-pr-sk-flip { display: flex; gap: 3px; }
.hb-pr-sk-flip i { width: 22px; height: 28px; border-radius: 4px; background: var(--sk); transform: rotate(-4deg); }
.hb-pr-sk-flip i:nth-child(2) { transform: rotate(3deg); }
.hb-pr-sk-prog { height: 8px; border-radius: 4px; background: var(--sk); overflow: hidden; }
.hb-pr-sk-prog i { width: 62%; height: 100%; background: var(--ska); }
.hb-pr-sk-calc { display: flex; flex-direction: column; gap: 6px; padding: 3px 0; }
.hb-pr-sk-calc i { height: 4px; border-radius: 2px; background: var(--sk); position: relative; }
.hb-pr-sk-calc i::after { content: ""; position: absolute; left: var(--p); top: -3px; width: 10px; height: 10px;
  box-sizing: border-box; border-radius: 50%; border: 1.5px solid var(--sk2); background: var(--hb-pr-surface); }
.hb-pr-sk-heat { display: grid; grid-template-columns: repeat(12, 1fr); gap: 2px; }
.hb-pr-sk-heat i { height: 6px; border-radius: 1px; background: var(--sk); }
.hb-pr-sk-heat i.on { background: var(--ska); }
.hb-pr-sk-heat i.hot { background: var(--skb); }
.hb-pr-sk-streak { display: flex; gap: 3px; }
.hb-pr-sk-streak i { width: 14px; height: 14px; border-radius: 50%; background: var(--sk); }
.hb-pr-sk-streak i.on { background: var(--skb); }
.hb-pr-sk-sec { display: flex; flex-direction: column; gap: 3px; padding: 4px 6px; border: 1px solid var(--sk2);
  border-radius: 6px; }
.hb-pr-sk-sec + .hb-pr-sk-sec { margin-top: 3px; }
.hb-pr-sk-sec u { display: block; width: 40%; height: 6px; border-radius: 2px; background: var(--sk2); }
.hb-pr-sk-tiles { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3px; }
.hb-pr-sk-tiles i { height: 34px; border-radius: 5px; background: linear-gradient(160deg, var(--sk), var(--sk2)); }
.hb-pr-sk-chk { display: flex; flex-direction: column; gap: 3px; }
.hb-pr-sk-chk i { height: 7px; margin-left: 11px; border-radius: 2px; background: var(--sk); position: relative; }
.hb-pr-sk-chk i::before { content: ""; position: absolute; left: -11px; top: 0; width: 7px; height: 7px;
  box-sizing: border-box; border: 1.5px solid var(--sk2); border-radius: 2px; }
`;var f5=[uw,cw,dw,pw,hw,fw,bw,mw,gw,xw,yw,vw,ww,kw,Sw,Tw,Nw,Aw,Cw,Ew,Mw,Rw,Bw,Ow,zw,_w,Lw,Dw,Hw,$w,Uw,jw,Iw,Yw,Gw,Xw,qw,Vw,Kw,Fw,Zw,Qw,Pw],Ww=f5.join(`
`);var sn=S(j(),1);var mr=S(j(),1);var Jw=new WeakSet;function tk(e){return e==="auto"||e==="scroll"||e==="overlay"}function ek(e,t){return!tk(getComputedStyle(e).overflowY)||e.scrollHeight<=e.clientHeight+1?!1:t>0?e.scrollTop+e.clientHeight<e.scrollHeight-1:e.scrollTop>0}function b5(e){return tk(getComputedStyle(e).overflowX)&&e.scrollWidth>e.clientWidth+1}function m5(e,t){if(e.defaultPrevented||e.ctrlKey||Jw.has(e))return;let n=e.deltaMode===1?16:e.deltaMode===2?600:1,a=e.deltaY*n;if(!a||Math.abs(a)<=Math.abs(e.deltaX*n))return;let r=null;for(let o=e.target;o&&o!==t;o=o.parentElement){if(ek(o,a))return;!r&&b5(o)&&(r=o)}if(r){for(let o=r.parentElement;o;o=o.parentElement)if(ek(o,a)){Jw.add(e),e.preventDefault(),o.scrollTop+=a;return}}}function nk(e){let t=n=>m5(n,e);return e.addEventListener("wheel",t,{passive:!1}),()=>e.removeEventListener("wheel",t)}var za=S(j(),1),uk=S(N(),1),Yb=(0,za.createContext)({walks:new Map,setWalk:()=>{}});function ik({children:e}){let[t,n]=(0,za.useState)(()=>new Map),a=(0,za.useCallback)((o,i)=>{n(l=>{let s=l.get(o);if(s===i||s&&i&&s.steps===i.steps&&s.at===i.at&&s.from===i.from)return l;let u=new Map(l);return i===void 0?u.delete(o):u.set(o,i),u})},[]),r=(0,za.useMemo)(()=>({walks:t,setWalk:a}),[t,a]);return(0,uk.jsx)(Yb.Provider,{value:r,children:e})}function lk(e){let{walks:t}=(0,za.useContext)(Yb);return e===void 0?void 0:t.get(e)}function sk(){return(0,za.useContext)(Yb).setWalk}var ou=S(j(),1);var fk=S(j(),1);var ck=["mail","rupee","bell","cal","check","clock","chart","photo","spark","chat","brain","sun","moon","sunset","note","globe","search","heart","plane","bed","food","walk","pin","trophy","lock","star","leaf","flame","ticket","info","alert"];function D(e){return typeof e=="number"&&isFinite(e)?e:null}function Gb(e,t){let n=e.slice(0,t);return/[\ud800-\udbff]$/.test(n)?n.slice(0,-1):n}function L(e,t=120){if(typeof e!="string")return;let n=e.trim();if(n)return Gb(n,t)}var y5=/^[\s\u001c-\u001f\u0085]*$/;function Sd(e){return[...e.filter(t=>typeof t=="string"&&!y5.test(t)),...e]}function M(e,t=120){for(let n of e){let a=L(n,t);if(a!==void 0)return a}}function ko(e,t){if(e.length<=t)return e;let n=e.slice(0,t-1);/[\uD800-\uDBFF]$/.test(n)&&(n=n.slice(0,-1));let a=n.search(/\s\S*$/);return`${(a>t/2?n.slice(0,a):n).replace(/[\s,;:.–—-]+$/,"")}\u2026`}function Ke(e,t=120){let n=M(e,1/0);return n===void 0?void 0:ko(n,t)}function te(e){return e.find(t=>Array.isArray(t))}function So(e){if(ck.includes(e))return e}function dk(e){return typeof e=="string"&&/^[0-9a-f]{8}$/.test(e)?e:void 0}function pk(e){if(!(typeof e!="number"||!Number.isInteger(e)||e<1||e>9999))return e}function au(e){if(typeof e!="string")return;let t=e.trim().toLowerCase();return t==="left"||t==="center"||t==="right"?t:void 0}function To(e){if(typeof e=="string"&&/^[a-z][a-z0-9_-]{0,23}$/.test(e))return e}function we(e){if(typeof e=="string"&&/^https:\/\//.test(e))return e}function ru(e,t,n){if(e==null)return;let a=we(e);return a||t.at(n).drop(`${n} must be an https link; left out`),a}var v5=/^http:\/\/(?:127\.0\.0\.1|localhost|\[::1\])(?::\d{1,5})?(?:[/?#]|$)/i;function hk(e){if(typeof e!="string")return;let t=e.trim();if(/^https:\/\//i.test(t)||v5.test(t))return t}function _(e){return Object.fromEntries(Object.entries(e).filter(([,t])=>t!==void 0))}var Ll=class e{path;dropped;constructor(t="",n=[]){this.path=t,this.dropped=n}at(t){let n=this.path?`${this.path}.${t}`:String(t);return new e(n,this.dropped)}drop(t){return this.dropped.push({path:this.path,why:t}),null}};function U(e,t,n,a){return e.length>t&&n.drop(`kept the first ${t} ${a} of ${e.length}`),e.slice(0,t)}function ar(e,t=120){return D(e)!==null?String(e):L(e,t)}function zr(e,t=120){for(let n of e){let a=ar(n,t);if(a!==void 0)return a}}var w5=/@\w[\w-]*:|@(?:diff|staged)\b/,fn="a button's message can't start with / @ or ! or carry @-references";function ze(e){if(typeof e!="string")return!1;let t=e.replace(/[\p{Cf}\p{Cc}]/gu,n=>n===`
`||n==="	"?n:"").trim();return/^[/@!]/.test(t)||w5.test(t)}var Xb=()=>{},ue=(0,fk.createContext)({send:async()=>"nowhere",fill:Xb}),bk=120,_a={sent:"Sent to chat.",drafted:"In the composer \u2014 press Send.",blocked:"Blocked from sending \u2014 in the composer \u2014 press Send.",failed:"Send failed \u2014 nothing was sent or kept.",closed:"Not sent \u2014 open this board's chat to answer.",nowhere:"No chat here.",unknown:"Delivery unconfirmed \u2014 check this board's chat and composer before retrying."};var Td=S(j(),1),J=(0,Td.createContext)({externalResources:!0,trackerManagement:!0,chatActions:!0,completeDraftedForms:!0});function Yt(){let{remoteImages:e,externalResources:t}=(0,Td.useContext)(J);return e??t}var mk=S(N(),1),k5={mail:'<path d="M4 6h16v12H4z"/><path d="m4 7 8 6 8-6"/>',rupee:'<path d="M7 5h10M7 9h10M13 19 8 13h2a4 4 0 0 0 0-8"/>',bell:'<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',cal:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16"/>',check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',clock:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l2.5 2"/>',search:'<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4-4"/>',note:'<path d="M6 4h9l4 4v12H6z"/><path d="M14 4v5h5M9 13h7M9 17h5"/>',globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.5 3.5 5.5 3.5 8.5s-1 6-3.5 8.5c-2.5-2.5-3.5-5.5-3.5-8.5s1-6 3.5-8.5z"/>',chart:'<path d="M4 19h16"/><path d="m5 15 4-5 4 3 6-7"/>',photo:'<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 5-4 4 3 3-2 4 3"/>',spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',chat:'<path d="M20 12a8 8 0 0 1-11.5 7.2L4 20l1-4.2A8 8 0 1 1 20 12z"/>',brain:'<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3V4zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3V4z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',moon:'<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',sunset:'<path d="M4 18h16M7 14a5 5 0 0 1 10 0M12 4v3M4.9 8.9l1.4 1.4M19.1 8.9l-1.4 1.4"/>',heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',plane:'<path d="M10.5 13.5 3 11l1.5-1.5 7.5 1L16 6.5a2 2 0 0 1 3 3L15 13.5l1 7.5L14.5 22.5 12 15z"/>',bed:'<path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.6"/>',food:'<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M16 21V3c-2 1.5-3 4-3 7h3"/>',walk:'<circle cx="13" cy="4.5" r="1.8"/><path d="M10 21l2-6 2.5 2V21M9 12l2-4 3 1 2 3M11 8l-2 5"/>',pin:'<path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>',trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8M9.5 17h5"/>',lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',star:'<path d="m12 4 2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 16.4l-4.8 2.5.9-5.4-3.9-3.8 5.4-.8z"/>',leaf:'<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14M5 19l7-7"/>',flame:'<path d="M12 21a6 6 0 0 0 6-6c0-4-3-6-4-10-2 2-3 4-3 6-1-1-1.5-2-1.5-3C7 10 6 12.5 6 15a6 6 0 0 0 6 6z"/>',ticket:'<path d="M4 8a2 2 0 0 0 0 4v4h16v-4a2 2 0 0 1 0-4V4H4zM14 4v16" transform="translate(0 2) scale(1 .9)"/>',info:'<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.01"/>',alert:'<path d="M12 4.5 21 19.5H3z"/><path d="M12 10.5v4M12 17v.01"/>'};function fe({name:e,size:t=16,stroke:n=2}){return(0,mk.jsx)("svg",{width:t,height:t,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:n,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",dangerouslySetInnerHTML:{__html:k5[e]}})}var sa=S(N(),1);function gk({items:e}){let{send:t}=(0,ou.useContext)(ue),{chatActions:n}=(0,ou.useContext)(J);return(0,sa.jsx)("div",{className:"hb-actions",children:e.map((a,r)=>(0,sa.jsxs)("button",{type:"button",className:"hb-pill",title:n?a.run:"No chat here.",disabled:!n,onClick:n?()=>t(a.run):void 0,children:[(0,sa.jsx)(fe,{name:"spark",size:14,stroke:2.2}),a.label]},r))})}function xk({label:e,run:t,url:n}){let{send:a}=(0,ou.useContext)(ue),{externalResources:r,chatActions:o}=(0,ou.useContext)(J);return t?(0,sa.jsx)("div",{className:"hb-actions",children:(0,sa.jsxs)("button",{type:"button",className:"hb-pill",title:o?t:"No chat here.",disabled:!o,onClick:o?()=>a(t):void 0,children:[(0,sa.jsx)(fe,{name:"spark",size:14,stroke:2.2}),e]})}):(0,sa.jsx)("div",{className:"hb-actions",children:r?(0,sa.jsxs)("a",{className:"hb-pill",href:n,target:"_blank",rel:"noreferrer",children:[(0,sa.jsx)(fe,{name:"globe",size:14,stroke:2.2}),e]}):(0,sa.jsxs)("span",{role:"note",children:[e," (link unavailable)"]})})}var S5=3;function yk(e,t){let n=te([e.items,e.buttons]);if(!n)return t.drop("actions needs items");let a=[];return n.forEach((r,o)=>{let i=M([r?.label,r?.text],40),l=M([r?.run,r?.ask,r?.message],300);if(!i||!l){t.at("items").at(o).drop("button needs a label and a run message");return}if(ze(l)){t.at("items").at(o).drop(fn);return}a.push({label:i,run:l})}),a.length?{type:"actions",items:U(a,S5,t,"buttons")}:t.drop("actions has no usable button")}function vk(e,t){let n=M([e.label,e.text],40);if(!n)return t.drop("button needs a label");let a=M([e.run,e.ask,e.message],300),r=we(e.url);return!a&&!r?t.drop("button needs run or an https url"):ze(a)?t.drop(fn):_({type:"button",label:n,run:a,url:r})}var Ed=S(j(),1);function Nd(){return typeof navigator<"u"&&navigator.language?navigator.language:"en-US"}function wk(){return/-IN$/.test(Nd())}function qb(e,t){return e.toLocaleString("en-IN",{maximumFractionDigits:t})}function Ad(e,t="%"){if(e==null||!isFinite(e))return"";let n=Math.abs(e).toFixed(1),a=t==="pt"?" pt":"%";return e>0?`\u25B2 ${n}${a}`:e<0?`\u25BC ${n}${a}`:`${n}${a}`}var T5=/^([$₹€£¥])(Cr|K|M|B)?$/,N5=/^([$₹€£¥])(\s?\p{L}[\p{L} .]{0,11})$/u;function rr(e,t){let n=T5.exec(t??""),a=n??N5.exec(t??"");if(!a)return null;let[,r,o=""]=a,i=Math.abs(e),l=i>=1e3?0:n?o?1:2:i>=100?1:2,s=r==="\u20B9"?qb(i,l):dt(i,{digits:l});return`${e<0?"-":""}${r}${s}${o==="Cr"?" Cr":o}`}function dt(e,{digits:t}={}){let n=Math.abs(e);return t===void 0&&(t=n>=1e3?0:n>=100?1:2),e.toLocaleString(Nd(),{maximumFractionDigits:t})}function kk(e,t=Nd()){return new Intl.NumberFormat(t,{notation:"compact",maximumSignificantDigits:3}).format(e)}function Cd(e,t=1){return`${dt(e,{digits:t})}%`}function La(e,t){let n=rr(e,t);if(n!==null)return n;let a=dt(e);if(t==="%")return`${a}%`;if(!t)return a;let r=/^[a-z]{3,}s$/i.test(t);return e===1&&r?`${a} ${t.slice(0,-1)}`:`${a} ${t}`}var iu=S(N(),1);function Z({text:e}){let t=[],n=/\*\*(.+?)\*\*/g,a=0;for(let r of e.matchAll(n))r.index>a&&t.push(e.slice(a,r.index)),t.push((0,iu.jsx)("strong",{children:r[1]},r.index)),a=r.index+r[0].length;return a<e.length&&t.push(e.slice(a)),(0,iu.jsx)(iu.Fragment,{children:t})}var Ge=S(N(),1);function Sk({text:e}){return(0,Ge.jsx)("div",{className:"hb-heading",children:(0,Ge.jsx)(Z,{text:e})})}function Tk({text:e}){return(0,Ge.jsx)("div",{className:"hb-text",children:(0,Ge.jsx)(Z,{text:e})})}function Nk(){return(0,Ge.jsx)("div",{className:"hb-divider",role:"separator"})}function Ak({text:e,tone:t}){return(0,Ge.jsx)("div",{className:"hb-badge",children:(0,Ge.jsx)("span",{className:`hb-chip hb-chip-${t??"plain"}`,children:e})})}function Md({text:e,url:t}){let{externalResources:n}=(0,Ed.useContext)(J);return n?(0,Ge.jsx)("div",{className:"hb-link",children:(0,Ge.jsxs)("a",{href:t,target:"_blank",rel:"noreferrer",children:[(0,Ge.jsx)(fe,{name:"globe",size:14,stroke:2.2}),e]})}):(0,Ge.jsxs)("div",{className:"hb-text",role:"note",children:[e," (link unavailable)"]})}function Ck({url:e,caption:t}){let n=Yt(),[a,r]=(0,Ed.useState)(!1);return n?a?null:(0,Ge.jsxs)("figure",{className:"hb-image",children:[(0,Ge.jsx)("img",{src:e,alt:t??"",loading:"lazy",referrerPolicy:"no-referrer",onError:()=>r(!0)}),t&&(0,Ge.jsx)("figcaption",{children:t})]}):(0,Ge.jsxs)("div",{className:"hb-text",role:"note",children:[t&&(0,Ge.jsx)("div",{children:t}),"Image unavailable in this view."]})}function A5(e,t,n){if(e===null)return"no data";if(t===100&&!n)return`${e}%`;let a=rr(e,n);if(a!==null)return`${a} / ${rr(t,n)}`;let r=`${dt(e,{digits:3})} / ${dt(t,{digits:3})}`;return n?`${r} ${n}`:r}function Rd({label:e,value:t,max:n,unit:a}){let r=t===null?0:Math.max(0,Math.min(1,t/n));return(0,Ge.jsxs)("div",{className:"hb-card hb-bar",children:[(0,Ge.jsxs)("div",{className:"hb-bar-head",children:[(0,Ge.jsx)("span",{className:"hb-bar-label",children:e}),(0,Ge.jsx)("span",{className:"hb-bar-amount",children:A5(t,n,a)})]}),(0,Ge.jsx)("div",{className:"hb-bar-track",children:(0,Ge.jsx)("span",{className:"hb-bar-fill",style:{width:`${r*100}%`}})})]})}function Ek(e,t){let n=M([e.text,e.title],80);return n?{type:"heading",text:n}:t.drop("heading needs text")}function Mk(e,t){let n=Ke([e.text,e.content,e.body],600);return n?{type:"text",text:n}:t.drop("text needs text")}function Rk(){return{type:"divider"}}function C5(e){let t=typeof e=="string"?e.toLowerCase():"";if(["good","success","positive","ok"].includes(t))return"good";if(["warn","warning","bad","negative","danger"].includes(t))return"warn"}function Bk(e,t){let n=Ke([e.text,e.label],40);return n?_({type:"badge",text:n,tone:C5(e.tone)}):t.drop("badge needs text")}function Ok(e,t){let n=we(e.url)??we(e.href);return n?{type:"link",text:M([e.text,e.label,e.title],80)??E5(n),url:n}:t.drop("link needs an https url")}function E5(e){try{return new URL(e).hostname.replace(/^www\./,"")}catch{return e}}function zk(e,t){let n=we(e.url)??we(e.src)??we(e.image);return n?_({type:"image",url:n,caption:M([e.caption,e.alt,e.title],80)}):t.drop("image needs an https url")}function Bd(e,t){let n=M([e.label,e.title],40);if(!n)return t.drop("bar needs a label");let a=D(e.value);if(a===null&&e.value!==null)return t.drop("bar needs a numeric value");let r=D(e.max)??D(e.goal)??D(e.total)??100;return r<=0&&(r=100),_({type:"bar",label:n,value:a,max:r,unit:L(e.unit,12)})}var Am=S(j(),1);var Gt=S(j(),1);var M5=/^\d+(?:\.[A-Za-z_]+(?:\.\d+)*)*$/;function Vb(e){return Array.isArray(e)?e.some(Vb):e===null||typeof e!="object"?!1:typeof e.type=="string"?!0:Object.values(e).some(Vb)}function Kb(e,t){if(!t&&Vb(e))return"\u25C7";if(e===null||typeof e!="object")return JSON.stringify(e)??"null";if(Array.isArray(e))return`[${e.map(o=>Kb(o,!1)).join(",")}]`;let n=e,a=typeof n.type=="string"&&typeof n.path=="string"&&M5.test(n.path);return`{${Object.keys(n).filter(o=>!(a&&o==="path")).sort().map(o=>`${JSON.stringify(o)}:${Kb(n[o],!1)}`).join(",")}}`}function Fb(e){let t=Kb(e,!0),n=2166136261;for(let a=0;a<t.length;a++)n^=t.charCodeAt(a),n=Math.imul(n,16777619)>>>0;return n.toString(16)}var R5=0,B5=e=>`${Fb(e)}:~${R5+=1}`,O5=new WeakMap,z5=new WeakMap;function Od(e,t){O5.set(e,t)}function Zb(e){return z5.get(e)}function _k(e){return B5(e)}function Qb(e){return`k:${e}`}var hi=new Map,_5=new Set;var Jb=new Map,Pb=new Map,Wb=new Map,L5=150;function D5(e){let t=e?.state;return t&&typeof t=="object"&&!Array.isArray(t)?{...t}:{}}function em(e,t){if(e===t)return!0;if(e===null||t===null||typeof e!="object"||typeof t!="object"||Array.isArray(e)!==Array.isArray(t))return!1;let n=e,a=t,r=Object.keys(n);return r.length===Object.keys(a).length&&r.every(o=>Object.prototype.hasOwnProperty.call(a,o)&&em(n[o],a[o]))}async function H5(e,t,n,a){await e(`/blocks/${t}/state`,{method:"PUT",body:{state:a}}),n.confirmed={...a};for(let r of n.failedEdits.keys())Object.prototype.hasOwnProperty.call(a,r)&&n.failedEdits.delete(r)}function tm(e,t){let n=hi.get(t);if(n&&!n.released)return n.loaded;let a={state:{},confirmed:{},failedEdits:n?.failedEdits??new Map,loaded:Promise.resolve({}),saving:n?.saving??Promise.resolve(),ready:!1,released:!1},r=()=>e(`/blocks/${t}/state`),o=n?n.saving.then(r):r();return a.loaded=o.then(i=>{let l=D5(i);a.confirmed=l,Object.assign(a.state,l);for(let[s,u]of a.failedEdits){let c=l[s];em(c,u.value)||!em(c,u.previous)?hi.get(t)===a&&!a.released&&a.failedEdits.delete(s):a.state[s]=u.value}return a.ready=!0,a.state},()=>(hi.get(t)===a&&(a.failedEdits.size>0?a.released=!0:hi.delete(t)),{})),hi.set(t,a),a.loaded}function $5(e){let t=hi.get(e);return t!==void 0&&t.ready?t.state:null}async function Lk(e,t,n,a){let r=tm(e,t),o=hi.get(t);if(!o)return;let i=()=>{if(o.ready)return o.state[n]=a,{...o.state}},l=o.ready?Promise.resolve(i()):r.then(i);o.saving=o.saving.then(async()=>{let s=await l;if(s!==void 0)try{await H5(e,t,o,s)}catch{o.failedEdits.set(n,{value:a,previous:o.confirmed[n]})}}).then(()=>{},()=>{}),await o.saving}function Dk(e){return _5.has(e)}function Hk(e,t){return e[t]}function $k(e,t){let n=`${e}\0${t}`;return Jb.has(n)?{value:Jb.get(n)}:void 0}function nm(e,t,n,a,r,o){n!==null&&Jb.set(`${t}\0${n}`,r);let i=$5(t);if(i!==null&&o!=="never"&&(i[a]=r),!e||o==="never")return;if(o==="now"){Lk(e,t,a,r);return}let l=`${t}\0${a}`;Pb.set(l,{rest:e,value:r}),Wb.has(l)||Wb.set(l,setTimeout(()=>{Wb.delete(l);let s=Pb.get(l);if(s!==void 0){Pb.delete(l);let u=l.indexOf("\0");Lk(s.rest,l.slice(0,u),l.slice(u+1),s.value)}},L5))}function Uk(e,t){return e.includes(t)?e.filter(n=>n!==t):[...e,t].sort((n,a)=>n-a)}function jk(e,t){if(!Array.isArray(e))return null;let n=new Set;for(let a of e)Number.isInteger(a)&&a>=0&&a<t&&n.add(a);return[...n].sort((a,r)=>a-r)}var or=(0,Gt.createContext)(null),No=(0,Gt.createContext)(null),ir=(0,Gt.createContext)(""),_r=(0,Gt.createContext)(null);function ua(e){let{rest:t,blockId:n}=(0,Gt.useContext)(ue),a=(0,Gt.useContext)(or),r=(0,Gt.useContext)(No),o=(0,Gt.useContext)(_r),i=(0,Gt.useContext)(ir),l=a===null?null:JSON.stringify([i,a,e.field??""]),s=n!==void 0&&a!==null&&Dk(n),u=a===null?null:`${a}${e.field??""}`,c=`${e.path??""}${e.field??""}`,p=e.door==="identity",d=e.standaloneDurable===!0&&!p&&e.path!==void 0&&e.path.length>0?c:null,h=(p||s)&&u!==null,f=h&&u!==null?Qb(u):c,x=(0,Gt.useRef)(!1),[v,g]=(0,Gt.useState)(()=>{if(r!==null)return l===null?e.initial():r.has(l)?e.revive(r.get(l))??e.initial():d!==null&&o!==null?e.revive(o.read(d))??e.initial():e.initial();if(n===void 0||u===null||!h)return e.initial();let b=$k(n,u);return b===void 0?e.initial():e.revive(b.value)??e.initial()});return(0,Gt.useEffect)(()=>{if(r!==null||!t||n===void 0||p&&u===null)return;let b=!0;return tm(t,n).then(y=>{if(!b||x.current||(e.skip?.()??!1))return;let w=Hk(y,f);if(w===void 0)return;let k=e.revive(w);k!==null&&(g(k),u!==null&&nm(void 0,n,u,f,e.stored(k),"never"))}),()=>{b=!1}},[t,n,f,s,r]),[v,(b,y=!0)=>{if(y&&(x.current=!0),g(b),r!==null){if(y&&l!==null){let k=e.stored(b);r.set(l,k),d!==null&&o!==null&&o.edit(d,k)}return}if(n===void 0||!y||p&&u===null)return;let w=t?e.door==="always"?"now":"coalesce":"never";nm(t,n,u,f,e.stored(b),w)}]}var U5=["line","bar","area","stacked","hbar","combo","pie","donut","scatter","waterfall","histogram","range","gauge","bullet","funnel","pareto","radar","control","bubble","box","treemap"],j5={doughnut:"donut",stackedbar:"stacked",horizontalbar:"hbar",barh:"hbar",hist:"histogram",rangebar:"range",floatingbar:"range",dial:"gauge",speedometer:"gauge",bulletgraph:"bullet",heatmap:"treemap"};function lu(e){if(typeof e!="string")return"line";let t=e.toLowerCase().replace(/[\s_-]/g,""),n=U5.find(a=>a===t);return n||(j5[t]??"line")}function Dd(e){return e==="stacked"||e==="area"?6:e==="scatter"||e==="bullet"||e==="bubble"?2:e==="box"?8:e==="waterfall"||e==="histogram"||e==="range"||e==="funnel"||e==="pareto"||e==="control"||e==="treemap"||e==="gauge"?1:3}function Xk(e,t,n,a,r){return e!=="combo"||t===0?!1:a==="right"?!0:n!==void 0&&n!==r}var am="(jan(uary)?|feb(ruary)?|mar(ch)?|apr(il)?|may|june?|july?|aug(ust)?|sep(t(ember)?)?|oct(ober)?|nov(ember)?|dec(ember)?)\\.?",_d="('?\\d{2}|\\d{4})",Ik=`(fy\\s*)?${_d}([-/]\\d{2,4})?`,I5=["-?\\d+(\\.\\d+)?",`${am}(\\s*[-'\u2019/]?\\s*${_d})?`,`\\d{1,2}\\s+${am}(,?\\s+${_d})?`,`${am}\\s+\\d{1,2}(,?\\s+\\d{4})?`,`q[1-4](\\s*[-'\u2019]?\\s*${Ik})?`,`${Ik}\\s*-?\\s*q[1-4]`,`fy\\s*${_d}([-/]\\d{2,4})?`,"\\d{4}-\\d{2}(-\\d{2}([t ].*)?)?","\\d{1,2}[/.-]\\d{1,2}[/.-]\\d{2,4}","(year|yr|month|week|wk|day|hour|hr)s?\\s*\\d+"].map(e=>new RegExp(`^${e}$`,"i"));function Y5(e){let t=String(e).trim();return I5.some(n=>n.test(t))}function fi(e){if(e.type!=="bar")return e.type;let{x:t}=e;return t.every(Y5)?"bar":t.some(a=>String(a).length>12)||t.length>=2&&t.length<=3||e.series.length===1&&t.length>=9?"hbar":"bar"}function Hl(e){let t=fi(e),n=[e.title?.trim()||e.series[0].name||"Chart",`${t} chart`],a=t!=="pie"&&t!=="donut"&&t!=="hbar";e.xLabel&&(a||t==="hbar")&&n.push(`${e.xLabel}${a?" along the bottom":" along the bars"}`),e.yLabel&&a&&n.push(`${e.yLabel} up the side`);let r=e.series[0].unit??e.unit,o=e.series[0].data.filter(l=>l!==null);if(o.length&&t!=="pie"&&t!=="donut"){let l=rm(e.series[0].data),s=l===null?"":`, ${l>=0?"up":"down"} ${Math.abs(l).toFixed(1)}%`;n.push(`${C(o[0],r)} to ${C(o[o.length-1],r)}${s}`)}let i=X5(e);return i.length&&n.push(i.length<=4?`${i.join(", ")} no data`:`${i.length} of ${e.x.length} labels with no data`),e.caveat&&n.push(e.caveat),n.join(". ")}function rm(e){let t=e.filter(n=>n!==null);return t.length<2||t[0]===0?null:(t[t.length-1]-t[0])/Math.abs(t[0])*100}var Yk=8;function qk(e,t){let n=[];if(t.forEach((l,s)=>{l!==null&&l>0&&s<e.length&&n.push({label:e[s],value:l})}),n.length<=Yk)return{x:n.map(l=>l.label),data:n.map(l=>l.value)};let a=[...n].sort((l,s)=>s.value-l.value),r=new Set(a.slice(0,Yk-1)),o=n.filter(l=>r.has(l)),i=0;for(let l of n)r.has(l)||(i+=l.value);return{x:[...o.map(l=>l.label),"Other"],data:[...o.map(l=>l.value),i]}}function Vk(e,t){let n=new Array(t).fill(0),a=new Array(t).fill(0);return e.map(r=>{let o=[];for(let i=0;i<t;i++){let l=r.data[i]??null;l===null?o.push(null):l>=0?(o.push({from:n[i],to:n[i]+l}),n[i]+=l):(o.push({from:a[i],to:a[i]+l}),a[i]+=l)}return o})}function Kk(e,t){let n=null;for(let a of e){let r=a.data[t]??null;r!==null&&(n=(n??0)+r)}return n}function su(e){let t=[];return e.forEach((n,a)=>{for(let r of n.points??[])Ld(r.x)===null||Ld(r.y)===null||t.push({series:a,point:r,x:r.x,y:r.y})}),t.sort((n,a)=>n.x-a.x||n.y-a.y||n.series-a.series)}var Ld=e=>typeof e=="number"&&isFinite(e)?e:null,om=e=>typeof e=="number"||typeof e=="string"&&e.trim()!==""&&isFinite(Number(e));function im(e){let t=e.x.length>0&&e.x.every(om);return e.x.map((n,a)=>e.labels?.[a]||(t?void 0:String(n))||void 0)}function Hd(e){return e.type==="scatter"?(e.series[0]?.points??[]).flatMap(t=>t.label?[t.label]:[]):e.type==="bubble"?im(e).map((t,n)=>t??`Point ${n+1}`):e.x.map(String)}function $d(e){let t=0,n=!1,a=!1;return e.map(r=>{if(n)return null;if(r.total===!0){let l=Ld(r.value);return!a&&l!==null&&(t=l),{label:r.label,from:0,to:t,total:!0}}let o=Ld(r.value);if(o===null)return n=!0,null;let i={label:r.label,from:t,to:t+o,total:!1};return t+=o,a=!0,i})}var G5=/^(.+?)\s+(?:against|by|vs\.?)\s+(.+)$/i;function uu(e){let t=typeof e=="string"?G5.exec(e.trim()):null;if(!t)return{};let n=Gk(t[1]),a=Gk(t[2]);return a&&n?{x:a,y:n}:{}}function Gk(e){return e.trim().toLowerCase().replace(/[\s:,.?!]+$/,"")||void 0}function Dl(e,t){if(!e.length)return{min:0,max:1};let n=Math.min(...e),a=Math.max(...e);t&&(n=Math.min(0,n));let r=(a-n||Math.abs(a)||1)*.08;return{min:t&&n>=0?0:n-r,max:a+r}}function oe(e){return`var(--hb-chart-${e%8+1})`}function Ud(e){let t=e*100;return t<10?`${+t.toFixed(1)}%`:`${Math.round(t)}%`}function lm(e,t){let n=e.filter(r=>r!==null),a=n.reduce((r,o)=>r+o,0);if(!(n.some(r=>r<0)||a<=0))return`${Ud(t/a)} of total`}function Ct(e,t){return e[t].name??(e.length===1?"Value":`Series ${t+1}`)}function X5(e){return e.x.filter((t,n)=>e.series.every(a=>a.data[n]===null||a.data[n]===void 0)).map(String)}function jd(e,t){if(e.type==="scatter"){let i=su(e.series);return{left:Dl(i.map(l=>l.y),!1),right:null,x:Dl(i.map(l=>l.x),!1)}}if(t){let i=t.flat().flatMap(l=>l===null?[]:[l.from,l.to]);return{left:Dl(i,!0),right:null}}if(e.type==="range"){let i=e.series.flatMap(l=>(l.span??[]).flatMap(s=>s?zd([s.low,s.high,s.now]):[]));return{left:Dl(i.length?i:zd(e.series[0].data),!1),right:null}}let n=e.series.filter(i=>!i.right).flatMap(i=>zd(i.data)),a=e.series.filter(i=>i.right).flatMap(i=>zd(i.data)),r=e.type==="bar"||e.type==="combo"||e.type==="histogram",o=a.length?Dl(a,!1):null;return{left:Dl(n,r),right:o}}function sm(e){let t=0,n=-1,a=-1;return e.forEach((r,o)=>{r!==null&&(t+=r,r>a&&(a=r,n=o))}),{total:t,tallest:n}}function zd(e){return e.filter(t=>t!==null)}var cu=1e5,q5=12;function C(e,t,{full:n=!1}={}){let a=(t?.length??0)>1?rr(e,t):null;if(a!==null)return a;if(t==="%")return Cd(e);let r=Math.abs(e),o=t==="\u20B9"||t==="INR",i=o?"\u20B9":t&&/^[$€£¥]$/.test(t)?t:"",l=!n&&r>=cu,s=r>=1e3?0:2,u=l?kk(r,o||wk()?"en-IN":void 0):o?qb(r,s):dt(r,{digits:s}),c=`${e<0?"-":""}${i}${u}`;return i||!t||t==="pts"||t.length>q5?c:`${c} ${t}`}function du(e,t,n,{full:a=!1}={}){if(e===null||t===null){let r=e??t;return r===null?"\u2013":C(r,n,{full:a})}return`${C(e,n,{full:a})}\u2013${C(t,n,{full:a})}`}var Pk={min:[1,10],max:[1,10],round:[1,2],abs:[1,1],if:[3,3],emi:[3,3],sip:[3,3],pct:[2,2],prepay_years:[4,4],prepay_interest:[4,4],balance:[4,4],principal_paid:[4,4],interest_paid:[4,4],sip_value:[3,3]};function Ao(e){return Object.hasOwn(Pk,e)}var Id=/\s*(?:((?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)|([A-Za-z_][A-Za-z0-9_]*)|(<=|>=|==|!=|[-+*/^(),<>]))/iy;function V5(e){if(e.length>300)throw new Error("formula too long");let t=[];for(Id.lastIndex=0;Id.lastIndex<e.length;){let n=Id.lastIndex;if(/^\s*$/.test(e.slice(n)))break;let a=Id.exec(e);if(!a)throw new Error(`can't read "${e.slice(n).trim().slice(0,12)}"`);t.push(a[1]??a[2]??a[3])}return t}function sr(e){let t=V5(e),n=0,a=0,r=()=>t[n],o=f=>{let x=t[n];if(f!==void 0&&x!==f)throw new Error(`expected ${f}`);return n+=1,x},i=()=>{if(a+=1,a>30)throw new Error("formula nests too deep")};function l(){let f=s();return["<","<=",">",">=","==","!="].includes(r())?{kind:"binary",op:o(),left:f,right:s()}:f}function s(){let f=u();for(;r()==="+"||r()==="-";)f={kind:"binary",op:o(),left:f,right:u()};return f}function u(){let f=c();for(;r()==="*"||r()==="/";)f={kind:"binary",op:o(),left:f,right:c()};return f}function c(){i();let f;return r()==="-"?(o(),f={kind:"negate",arg:c()}):r()==="+"?(o(),f=c()):f=p(),a-=1,f}function p(){let f=d();return r()==="^"?(o(),{kind:"binary",op:"^",left:f,right:c()}):f}function d(){let f=o();if(f===void 0)throw new Error("formula ends too soon");if(/^[\d.]/.test(f))return{kind:"number",value:Number(f)};if(f==="("){let m=l();return o(")"),m}if(!/^[A-Za-z_]/.test(f))throw new Error(`unexpected "${f}"`);if(r()!=="(")return{kind:"name",name:f};if(!Ao(f))throw new Error(`unknown helper ${f}()`);o("(");let x=[l()];for(;r()===",";)o(),x.push(l());o(")");let[v,g]=Pk[f];if(x.length<v||x.length>g)throw new Error(`${f}() takes ${v===g?v:`${v}-${g}`} values`);return{kind:"call",fn:f,args:x}}let h=l();if(n<t.length)throw new Error(`unexpected "${t[n]}"`);return h}function lr(e,t=new Set){return e.kind==="name"&&t.add(e.name),e.kind==="negate"&&lr(e.arg,t),e.kind==="binary"&&(lr(e.left,t),lr(e.right,t)),e.kind==="call"&&e.args.forEach(n=>lr(n,t)),[...t]}function Yd(e){return{left:e}}function Wk(e,t=1){if(e&&(e.left-=t,e.left<0))throw new Error("too much work")}function bi(e,t,n){try{let a=typeof e=="string"?sr(e):e,r=Jk(a,t,n);return Number.isFinite(r)?r:null}catch{return null}}function Jk(e,t,n){Wk(n);let a=r=>Jk(r,t,n);switch(e.kind){case"number":return e.value;case"name":{let r=t.get(e.name);if(r===void 0)throw new Error(`unknown name ${e.name}`);return r}case"negate":return-a(e.arg);case"binary":return K5(e.op,a(e.left),a(e.right));case"call":return e.fn==="if"?a(e.args[0])!==0?a(e.args[1]):a(e.args[2]):F5(e.fn,e.args.map(a),n)}}function K5(e,t,n){return e==="+"?t+n:e==="-"?t-n:e==="*"?t*n:e==="/"?e2(t,n):e==="^"?t**n:{"<":t<n,"<=":t<=n,">":t>n,">=":t>=n,"==":t===n,"!=":t!==n}[e]?1:0}function e2(e,t){if(t===0)throw new Error("division by zero");return e/t}function F5(e,t,n){switch(e){case"min":return Math.min(...t);case"max":return Math.max(...t);case"abs":return Math.abs(t[0]);case"round":return Z5(t[0],t[1]??0);case"pct":return e2(t[0],t[1])*100;case"emi":return Gd(t[0],t[1],t[2]);case"sip":return Zk(t[0],t[1],t[2]);case"prepay_years":return Qk(t[0],t[1],t[2],t[3],n).months/12;case"prepay_interest":return Qk(t[0],t[1],t[2],t[3],n).interest;case"balance":return t2(t[0],t[1],t[2],t[3]);case"principal_paid":return n2(t[0],t[1],t[2],t[3]);case"interest_paid":return Q5(t[0],t[1],t[2],t[3]);case"sip_value":return Zk(t[0],t[1],t[2])}throw new Error(`unknown helper ${e}()`)}function Z5(e,t){let n=10**Math.round(t);return Math.round(e*n)/n}var Fk=100;function um(e){if(!(e<=Fk))throw new Error(`a loan term is at most ${Fk} years`);return e*12}function Gd(e,t,n){let a=um(n);if(a<=0)throw new Error("emi needs a term");let r=t/12/100;if(r===0)return e/a;let o=(1+r)**a;return e*r*o/(o-1)}function Zk(e,t,n){let a=n*12,r=t/12/100;return r===0?e*a:e*((1+r)**a-1)/r*(1+r)}function t2(e,t,n,a){let r=um(n);if(r<=0)throw new Error("balance needs a term");let o=a*12;if(o<=0)return e;if(o>=r)return 0;let i=t/12/100;if(i===0)return e*(1-o/r);let l=(1+i)**o;return Math.max(0,e*l-Gd(e,t,n)*(l-1)/i)}function n2(e,t,n,a){return e-t2(e,t,n,a)}function Q5(e,t,n,a){let r=Math.min(Math.max(a*12,0),n*12);return Gd(e,t,n)*r-n2(e,t,n,a)}function Qk(e,t,n,a,r){if(a<0)throw new Error("the yearly extra can't be negative");let o=Gd(e,t,n),i=t/12/100,l=Math.ceil(um(n)),s=e,u=0,c=0;for(;s>.005&&c<l;){Wk(r),c+=1;let p=s*i;u+=p,s=Math.max(0,s+p-o),c%12===0&&(s=Math.max(0,s-a))}return{months:c,interest:u}}var cm=200,P5=3,pm=1e6,W5=/^[A-Za-z_][A-Za-z0-9_]{0,23}$/;function a2(e,t,n){if(!e||typeof e!="object"||Array.isArray(e))return n.drop("chart must be an object")??void 0;let a=e.x&&typeof e.x=="object"?e.x:{},r=L(a.name,24),o=!r||!W5.test(r)?'x needs a name like "y"':t.includes(r)?`x name "${r}" is an input's id`:Ao(r)?`x name "${r}" is a helper's name`:null;if(o)return n.drop(o)??void 0;let i=dm(a.from)??0,l=dm(a.to),s=dm(a.step)??1;if(l===null)return n.drop("x needs from, to and step (numbers or formulas)")??void 0;let u=[];if((te([e.series])??[]).forEach((p,d)=>{let h=n.at("series").at(d),f=M([p?.name,p?.label],40),x=M([p?.formula,p?.expr],300);if(!f||!x)return h.drop("series needs a name and a formula");eE(x,[...t,r],h),u.push({name:f,formula:x})}),!u.length)return n.drop("chart has no usable series")??void 0;let c=lu(e.kind);return _({kind:c==="area"||c==="bar"?c:"line",title:M([e.title],80),unit:M([e.unit],12),x:_({name:r,from:i,to:l,step:s,label:J5(M([a.label],40),r)}),series:U(u,P5,n,"series")})}function J5(e,t){if(!e)return;let n=`{${t}}`,a=e.match(/\{[^{}]*\}/g)??[];return(a.length===1?e.replace(a[0],n):e).split(n).map(o=>o.replace(/[{}]/g,"")).join(n).trim()||void 0}function dm(e){return D(e)??L(e,300)??null}function eE(e,t,n){try{let a=lr(sr(e)).filter(r=>!t.includes(r));a.length&&n.drop(`formula uses ${a.join(", ")}, which no input has; leaves gaps`)}catch(a){n.drop(`formula can't be read (${a.message}); leaves gaps`)}}function r2(e,t){let n=Yd(pm),a=d=>typeof d=="number"?d:bi(d,t,n),r=a(e.x.from),o=a(e.x.to),i=a(e.x.step);if(r===null||o===null||i===null)return null;let l=tE(r,o,i);if(!l.length)return null;let s=e.series.map(d=>nE(d.formula)),u=e.series.map((d,h)=>{let f=l.map(x=>{let v=s[h];return v?bi(v,new Map(t).set(e.x.name,x),n):null});return{name:d.name,data:f,right:!1}});if(u.every(d=>d.data.every(h=>h===null)))return null;let c=d=>e.x.label?e.x.label.split(`{${e.x.name}}`).join(String(d)):String(d),p=e.kind==="area"&&u.length>1?"line":e.kind;return _({type:p,title:e.title,x:l.map(c),series:u,unit:e.unit,figure:!1})}function tE(e,t,n){if(!(n>0)||t<e)return[];let a=i=>Math.floor((t-e)/i+1e-9)+1,r=n;if(a(r)>cm&&(r=n*Math.ceil(a(r)/cm)),!Number.isFinite(a(r)))return[];let o=Math.min(a(r),cm);return Array.from({length:o},(i,l)=>Math.round((e+l*r)*1e9)/1e9)}function nE(e){try{return sr(e)}catch{return null}}var tn=S(j(),1);var Xd=S(j(),1),Et=(0,Xd.createContext)(!1),Co=(0,Xd.createContext)(null),ur=(0,Xd.createContext)({remoteImages:!0,openOutside:!0});function Wt(e,t=11){return e.length*t*.6}function qd(e,t,n){if(e<=1||t<=0)return[0];let a=Math.max(1,Math.ceil(n/t)),r=[];for(let o=0;o<e;o+=a)r.push(o);return r}var aE=96,rE=14,oE=56;function hm(e,t,n){let a=Math.min(e/Math.max(t,1),aE),r=Math.min(Math.max(a*.6/n,rE),oE),o=Math.min(r,a*.9/n);return{slot:a,bar:o,start:(e-a*t)/2}}function pu(e,t,n,a,r=4){let o=u=>+u.toFixed(1),i=Math.min(r,t/2,Math.abs(n-a)),l=a<n?1:-1,s=e+t;return`M${o(e)},${o(n)}V${o(a+l*i)}Q${o(e)},${o(a)} ${o(e+i)},${o(a)}H${o(s-i)}Q${o(s)},${o(a)} ${o(s)},${o(a+l*i)}V${o(n)}Z`}var iE=12;function Eo(e){let t=[],n=null;return e.forEach((a,r)=>{if(a===null){n=null;return}n||(n={from:r,pts:[]},t.push(n)),n.pts.push(a)}),t}function mi(e,t=!1){if(t)return lE(e);if(e.length>iE)return sE(e);let n=a=>+a.toFixed(1);return e.map(([a,r],o)=>`${o?"L":"M"}${n(a)},${n(r)}`).join("")}function lE(e){if(!e.length)return"";let t=a=>+a.toFixed(1),n=`M${t(e[0][0])},${t(e[0][1])}`;for(let a=1;a<e.length;a++)n+=`L${t(e[a][0])},${t(e[a-1][1])}L${t(e[a][0])},${t(e[a][1])}`;return n}function sE(e){if(!e.length)return"";let t=a=>+a.toFixed(1),n=`M${t(e[0][0])},${t(e[0][1])}`;for(let a=0;a<e.length-1;a++){let r=e[a-1]??e[a],o=e[a],i=e[a+1],l=e[a+2]??i;n+=` C${t(o[0]+(i[0]-r[0])/6)},${t(o[1]+(i[1]-r[1])/6)} ${t(i[0]-(l[0]-o[0])/6)},${t(i[1]-(l[1]-o[1])/6)} ${t(i[0])},${t(i[1])}`}return n}function Vd(e,t=14,n=1/0){let a=e.map((i,l)=>l).sort((i,l)=>e[i]-e[l]),r=a.map(i=>e[i]);for(let i=1;i<r.length;i++)r[i]=Math.max(r[i],r[i-1]+t);if(r.length&&r[r.length-1]>n){r[r.length-1]=n;for(let i=r.length-2;i>=0;i--)r[i]=Math.min(r[i],r[i+1]-t)}let o=new Array(e.length);return a.forEach((i,l)=>o[i]=r[l]),o}function Fn(e,t,n=3){t-e<=1e-12*Math.max(Math.abs(e),Math.abs(t))&&([e,t]=[e-1,t+1]);let a=(t-e)/n,r=10**Math.floor(Math.log10(a)),o=r*([1,2,2.5,5].find(l=>a/r<=l)??10),i=[];for(let l=Math.floor(e/o);l<=Math.ceil(t/o);l++)i.push(+(l*o).toFixed(10));return i}var l2=210,uE=220,fm=10,s2=26,u2=16,Kd=8,cE=16,dE=14,pE=12,hE=80,o2=16,Fe=8;function bm(e){return e.type==="line"&&e.tone==="change"&&e.series.length===1}function gi(e){let t=e.find(a=>a!==null)??null,n=e.length-1;for(;n>=0&&e[n]===null;)n--;return{first:t,last:n}}function Fd(e,t,n){if(!bm(e))return oe(t);let a=gi(e.series[0].data).first??n;return n>=a?"var(--hb-good)":"var(--hb-warn)"}var hu=(e,t)=>t.unit??e.unit;function c2(e,t,n){let a=e.x.length,r=e.type==="bar"||e.type==="stacked"||e.type==="combo"||e.type==="histogram"||e.type==="range",o=fi(e),i=o!=="hbar"&&o!=="pie"&&o!=="donut",l=i&&e.xLabel?cE:0,s=i&&e.yLabel?dE:0,u=(e.height??(r?l2:uE))+l+s,c=u-s2-l,p=e.type==="line"?vE(e):[],d=fE(e),h=d.length?Fe+Math.max(...d.map(F=>Wt(C(F,e.unit)))):0,f=(r?4:Kd)+h,x=p.length?Math.min(110,14+Math.max(...p.map(F=>Wt(F.text,11.5)))):0,v=t-(x||(r?4:Kd)),g=v-f,m=e.type==="bar"?e.series.length:1,b=hm(g,a,m),y=F=>r?f+b.start+b.slot*(F+.5):f+(a===1?g/2:g*F/(a-1)),w=r?b.slot:a>1?g/(a-1):0,k=(e.type==="bar"||e.type==="histogram")&&a*m<=pE&&e.series.every(F=>F.data.every(Ft=>Ft===null||Wt(C(Ft,hu(e,F)),11.5)<=b.slot/m)),T=fm+(k?u2:0)+s,B=({min:F,max:Ft})=>ja=>T+(c-T)*(1-(ja-F)/(Ft-F||1)),O=B(d.length?{min:d[0],max:d[d.length-1]}:n.left),E=n.right?B(n.right):O,H=F=>F.right?E:O,$=Math.max(...e.x.map(F=>Wt(String(F)))),A=r?$+8:Math.max(hE,$+12),Y=qd(a,w,A),xe=p.map(F=>O(F.value)),je=Vd(xe,14,c),I=p.map((F,Ft)=>({series:F.series,at:F.at,text:F.text,dotY:xe[Ft],y:je[Ft],dot:Fd(e,F.series,F.value),ink:e.series.length===1?"var(--hb-ink)":oe(F.series)}));return{W:t,H:u,left:f,right:v,top:T,base:c,slotted:r,slot:b.slot,bar:b.bar,xAt:y,yAt:O,yOf:H,xLabels:Y,valueLabels:k,ends:I,ticks:d}}function fE(e){if(e.type==="line"&&e.series.length<2)return[];if(e.type!=="line"&&e.type!=="range")return[];let t=e.type==="range"?e.series.flatMap(n=>(n.span??[]).flatMap(a=>a?[a.low,a.high,a.now]:[])).filter(n=>n!==null):e.series.flatMap(n=>n.data.filter(a=>a!==null));return t.length?Fn(Math.min(...t),Math.max(...t)):[]}var bE=6,mE=14,gE=9,xE=6;function d2(e,t,n,a,r){let o=yE(e,t,n),i=a-Math.min(a,...o),l=Math.max(a,...o)-a,s=a-bE,u=a+mE;return i>l?u<=r+xE?u:s:s-gE>=0?s:u}function yE(e,t,n){let a=[];return e.forEach(([r,o],i)=>{r>=t&&r<=n&&a.push(o);let l=e[i+1];if(l)for(let s of[t,n])r<s&&l[0]>s&&a.push(o+(l[1]-o)*(s-r)/(l[0]-r))}),a}function vE(e){let t=e.series.length===1;return e.series.flatMap((n,a)=>{let r=gi(n.data).last;if(r<0)return[];let o=n.data[r],i=Ct(e.series,a),l=t?C(o,hu(e,n)):i.length>o2?`${i.slice(0,o2-1)}\u2026`:i;return[{series:a,at:r,value:o,text:l}]})}function mm(e,t,n){if(e.type==="histogram")return NE(e,t,n);if(e.type==="range")return AE(e,t,n);let a=[],r=n.base,o=0;return e.series.forEach((i,l)=>{let s=i.data[t]??null;s!==null&&(a.push({colour:Fd(e,l,s),name:Ct(e.series,l),value:C(s,hu(e,i),{full:!0})}),o+=Math.max(s,0),r=Math.min(r,n.yOf(i)(e.type==="stacked"||e.type==="area"?o:s)))}),{x:n.xAt(t),y:r,title:String(e.x[t]),rows:a,note:a.length?wE(e,t):"no data"}}function wE(e,t){if(e.series.length!==1||e.type!=="line")return;let n=e.series[0].data,a=n[t]??null,r=n.findIndex(i=>i!==null),o=n[r];if(!(a===null||t<=r||o===0))return`${Ad((a-o)/Math.abs(o)*100)} since start`}var kE=230,SE=30;function i2(e){return Fn(e.min,e.max)}function p2(e,t,n){let a=i2(n.x??{min:0,max:1}),r=i2(n.left),o=kE,i=o-SE,l=fm+6,s=r.length?Fe+Math.max(...r.map(m=>Wt(C(m,e.unit)))):0,u=Kd+s,c=t-Kd,p=a[0]??0,d=a[a.length-1]??1,h=r[0]??0,f=r[r.length-1]??1,x=m=>u+(c-u)*(m-p)/(d-p||1),v=m=>i-(i-l)*(m-h)/(f-h||1),g=su(e.series).map(m=>({...m,cx:x(m.x),cy:v(m.y)}));return{W:t,H:o,left:u,right:c,top:l,base:i,xAt:x,yAt:v,xTicks:a,yTicks:r,dots:g}}function gm(e,t,n){let a=n.dots[t],r=uu(e.title),o=e.series[a.series].unit??e.unit;return{x:a.cx,y:a.cy,title:a.point.label??Ct(e.series,a.series),rows:[{colour:oe(a.series),name:`${r.x??"x"} ${C(a.x)}`,value:`${r.y??"y"} ${C(a.y,o,{full:!0})}`}]}}var TE=8;function h2(e,t){let n=$d(e.series[0]?.points??[]),a=n.length,r=n.flatMap(b=>b===null?[]:[b.from,b.to]),o=r.length?Fn(Math.min(0,...r),Math.max(0,...r)):[0],i=l2,l=i-s2,u=4+(Fe+Math.max(...o.map(b=>Wt(C(b,e.unit))))),c=t-4,p=hm(c-u,a,1),d=b=>u+p.start+p.slot*(b+.5),h=n.filter(b=>b!==null),f=h.map(b=>Zd(b,e.unit)),x=h.length<=TE&&f.every(b=>Wt(b,11.5)<=p.slot-4),v=fm+(x?u2:0),g=b=>l-(l-v)*(b-o[0])/(o[o.length-1]-o[0]||1),m=e.x.map(b=>ko(String(b),Math.max(6,Math.floor((p.slot-6)/(11*.6)))));return{W:t,H:i,left:u,right:c,top:v,base:l,slot:p.slot,bar:p.bar,xAt:d,yAt:g,ticks:o,valueLabels:x,labels:m,bars:n}}function Zd(e,t){if(e.total)return C(e.to,t);let n=e.to-e.from;return`${n>0?"+":""}${C(n,t)}`}function xm(e,t,n){let a=n.bars[t],r=e.series[0]?.unit??e.unit,i=a.to-a.from>=0;return{x:n.xAt(t),y:n.yAt(Math.max(a.from,a.to)),title:String(e.x[t]),rows:[{colour:a.total?oe(0):i?"var(--hb-good)":"var(--hb-warn)",name:a.total?"Total":i?"\u25B2 increase":"\u25BC decrease",value:Zd(a,r)}],note:`balance ${C(a.to,r,{full:!0})}`}}function NE(e,t,n){let a=e.series[0],r=a.data[t]??null,o=r===null?[]:[{colour:oe(0),name:a.name??"Count",value:C(r,hu(e,a),{full:!0})}];return{x:n.xAt(t),y:r===null?n.base:n.yAt(r),title:String(e.x[t]),rows:o,note:r===null?"not counted":void 0}}function AE(e,t,n){let a=e.series[0],r=a.span?.[t]??{low:null,high:null,now:null},o=hu(e,a),l=r.low!==null&&r.high!==null?[{colour:oe(0),name:a.name??"Range",value:du(r.low,r.high,o,{full:!0})}]:[],s=[r.high,r.now].flatMap(u=>u===null?[]:[n.yAt(u)]);return{x:n.xAt(t),y:s.length?Math.min(...s):n.base,title:String(e.x[t]),rows:l,note:CE(r,o)}}function CE(e,t){if(e.now===null)return e.low===null?"no window":void 0;let n=`now ${C(e.now,t,{full:!0})}`;return e.low===null||e.high===null?n:e.now<e.low?`${n}, below the band`:e.now>e.high?`${n}, above the band`:n}var Qd=S(j(),1),EE=560;function Jt(e){let[t,n]=(0,Qd.useState)(0);return(0,Qd.useLayoutEffect)(()=>{let a=e.current;if(!a)return;let r=()=>n(Math.round(a.getBoundingClientRect().width));if(r(),typeof ResizeObserver>"u")return;let o=new ResizeObserver(r);return o.observe(a),()=>o.disconnect()},[e]),t||EE}function ME(e,t,n,a=!1){let r=t==="ArrowRight"||a&&t==="ArrowDown",o=t==="ArrowLeft"||a&&t==="ArrowUp";if(t==="Escape")return null;if(r)return e===null?0:Math.min(n-1,e+1);if(o)return e===null?n-1:Math.max(0,e-1)}function ca(e,t,n,a=!1,r){return{tabIndex:0,onKeyDown:o=>{if(r&&(o.key==="Enter"||o.key===" ")){o.preventDefault(),r();return}let i=ME(t,o.key,e,a);i!==void 0&&(o.preventDefault(),n(i))},onBlur:o=>{o.relatedTarget&&n(null)}}}var Lr=S(j(),1);var Il=S(j(),1);var Bn=S(j(),1);var Pd=S(j(),1),m2=S(N(),1),f2=(0,Pd.createContext)({board:void 0,text:void 0});function $l({board:e,text:t,children:n}){return(0,m2.jsx)(f2.Provider,{value:{board:e,text:t},children:n})}function b2(){return(0,Pd.useContext)(f2)}var RE=new Set(["link","button","calendar_add"]),BE=new Set(["link","calendar_add"]);function g2(e,t){let n=[],a=ym(e,t,n),r,o=a[0];t.remoteImages&&o?.type==="images"&&(r=o.images,a.shift());let i=a.length;for(;i>0&&RE.has(a[i-1].type);)i-=1;let l=a.slice(0,i),s=a.slice(i),u,c=l.findIndex(vm);if(c>=0){let[p]=l.splice(c,1);u=p.rows.map(([d,h])=>[d??"",h??""])}return{...r&&{collage:r},...n.length&&{captions:n},...u&&{facts:u,factsAt:c},body:l,actions:s}}function x2(e,t){let n=[];return{blocks:ym(e,t,n),captions:n}}function ym(e,t,n){let a=[],r=!t.remoteImages,o=!t.openOutside;for(let i of e)if(!(!t.openOutside&&BE.has(i.type))){if(o&&i.type==="button"&&i.url){if(i.run){let{url:l,...s}=i;a.push(s)}continue}if(!t.remoteImages&&i.type==="images"){for(let l of i.images)l.caption&&n.push(l.caption);continue}if(!t.remoteImages&&i.type==="image"){i.caption&&n.push(i.caption);continue}if(!t.remoteImages&&i.type==="person"&&i.image){let{image:l,...s}=i;a.push(s);continue}if(i.type==="list"&&i.items.some(l=>r&&l.image||o&&l.url)){a.push({...i,items:i.items.map(({image:l,url:s,...u})=>({...u,...l&&!r?{image:l}:{},...s&&!o?{url:s}:{}}))});continue}if(i.type==="row"||i.type==="section"){let l=ym(i.children,t,n);if(!l.length)continue;a.push(l.length===i.children.length&&l.every((s,u)=>s===i.children[u])?i:{...i,children:l});continue}a.push(i)}return a}function vm(e){return e.type==="table"&&!("structured"in e)&&!e.caption&&!e.highlight&&e.columns.length===2&&e.columns.every(t=>!t.trim())&&e.rows.length<=8}var Mo=S(j(),1);var y2=S(j(),1),Ul=class{constructor(t){this.ownerAvailable=t}ownerAvailable;active=!1;pending=new Map;records=new Map;listeners=new Set;available(){return this.active&&this.ownerAvailable()}activate(){this.active=!0}dispose(){this.active=!1,this.pending.clear(),this.records.clear()}getRecord(t){return this.records.get(t)??null}subscribe=t=>(this.listeners.add(t),()=>{this.listeners.delete(t)});begin(t,n){if(!this.active||!this.ownerAvailable()||t.length===0)return null;let a={},r={...n,rows:[...n.rows]};return this.pending.set(a,{path:t,record:r}),a}finish(t,n,a){let r=this.pending.get(t);if(this.pending.delete(t),!r||!this.active||!this.ownerAvailable()||n!=="sent")return;let{path:o,record:i}=r;this.records.set(o,i);for(let l of[...this.listeners])if(this.listeners.has(l))try{l()}catch{}this.active&&this.ownerAvailable()&&this.records.get(o)===i&&a?.(o,i)}},xi=(0,y2.createContext)(null),v2=()=>()=>{};var yi=S(N(),1);function Wd({children:e}){let t=(0,Mo.useContext)(No)!==null;return(0,yi.jsx)(Et.Provider,{value:!0,children:t?(0,yi.jsx)(OE,{children:e}):e})}function OE({children:e}){let t=(0,Mo.useContext)(xi),[n]=(0,Mo.useState)(()=>new Map),[a]=(0,Mo.useState)(()=>new Ul(()=>t?.available()??!1));return(0,Mo.useLayoutEffect)(()=>(a.activate(),()=>{a.dispose(),n.clear()}),[a,n]),(0,yi.jsx)(_r.Provider,{value:null,children:(0,yi.jsx)(No.Provider,{value:n,children:(0,yi.jsx)(ir.Provider,{value:"",children:(0,yi.jsx)(xi.Provider,{value:a,children:e})})})})}var w2=0,jl=[];function Ro(){return jl.push(++w2),w2}function Bo(e){let t=jl.indexOf(e);t>=0&&jl.splice(t,1)}function cr(e){return jl.length>0&&jl[jl.length-1]===e}var pt=S(N(),1),da={line:"Point",bar:"Column",area:"Point",stacked:"Part",hbar:"Row",combo:"Point",pie:"Slice",donut:"Slice",scatter:"Point",waterfall:"Step",histogram:"Bin",range:"Span",gauge:"Reading",bullet:"Row",funnel:"Stage",pareto:"Category",radar:"Axis",control:"Reading",bubble:"Bubble",box:"Group",treemap:"Tile"},zE='a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';function k2({detail:e,onClose:t,info:n,ask:a}){let r=(0,Bn.useRef)(null),o=(0,Bn.useRef)(null),i=(0,Bn.useContext)(Co),l=(0,Bn.useContext)(ur),s=(0,Bn.useMemo)(()=>n?x2(n,l):void 0,[n,l]),{fill:u,canFill:c}=(0,Bn.useContext)(ue),{chatActions:p}=(0,Bn.useContext)(J),d=(0,Bn.useRef)(0);return(0,Bn.useEffect)(()=>{let h=Ro();return d.current=h,()=>Bo(h)},[]),(0,Bn.useEffect)(()=>{r.current?.focus();let h=f=>{if(f.key==="Escape"){if(!cr(d.current))return;f.stopImmediatePropagation(),t()}else if(f.key==="Tab"){if(!cr(d.current))return;f.preventDefault(),f.stopImmediatePropagation();let x=[...o.current?.querySelectorAll(zE)??[]],v=x.indexOf(document.activeElement),g=v<0?0:(v+(f.shiftKey?-1:1)+x.length)%x.length;x[g]?.focus()}};return window.addEventListener("keydown",h),()=>window.removeEventListener("keydown",h)},[t]),(0,pt.jsxs)("div",{ref:o,className:"hb-chart-detail",role:"dialog","aria-modal":"true","aria-label":`Chart details: ${e.datum}`,onClick:h=>h.target===h.currentTarget&&t(),children:[(0,pt.jsx)("button",{ref:r,type:"button",className:"hb-overlay-close","aria-label":"Close chart details",onClick:t,children:(0,pt.jsx)("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round","aria-hidden":"true",children:(0,pt.jsx)("path",{d:"M6 6l12 12M18 6L6 18"})})}),(0,pt.jsxs)("div",{className:"hb-chart-detail-card",children:[(0,pt.jsxs)("div",{className:"hb-chart-detail-where",children:[e.kind,e.chartTitle?` \xB7 ${e.chartTitle}`:""]}),(0,pt.jsx)("div",{className:"hb-chart-detail-title",children:e.datum}),e.rows.map((h,f)=>(0,pt.jsxs)("div",{className:"hb-detail-row",children:[(0,pt.jsx)("i",{style:{background:h.colour}}),(0,pt.jsx)("span",{className:"hb-detail-name",children:h.name}),(0,pt.jsx)("b",{className:"hb-detail-value",children:h.value})]},f)),e.note&&(0,pt.jsx)("div",{className:"hb-detail-note",children:e.note}),s&&i&&(s.blocks.length>0||s.captions.length>0)&&(0,pt.jsx)("div",{className:"hb-chart-detail-info",children:(0,pt.jsx)($l,{children:(0,pt.jsxs)(Wd,{children:[s.captions.length>0&&(0,pt.jsx)("p",{className:"hb-info-captions",children:s.captions.join(" \xB7 ")}),i(s.blocks)]})})}),a&&(!p||u!==Xb&&c!==!1)&&(0,pt.jsx)("button",{type:"button",className:"hb-pill hb-chart-detail-ask",disabled:!p,title:p?void 0:"No chat here.",onClick:p?()=>{u(a),t()}:void 0,children:"Ask about this point"}),e.source&&(0,pt.jsx)("div",{className:"hb-detail-source",children:e.source})]})]})}var S2=S(N(),1),fu=(0,Il.createContext)(void 0),_E=(e,t,n=[],a=n.length)=>{let r=n.slice(0,10),o=Math.max(0,a-r.length),i=r.length?`${r.join(", ")}${o?` and ${o} more`:""}`:o?`and ${o} more`:"";return`Tell me more about ${e}${t?` in "${t}"`:""}${a?` (${a}): ${i}`:""}`};function LE(e){let t=n=>{for(let a of n){if(a.type==="table"){let r=a,o=r.rows??[],i=r.columns?.[0]?.id;return{names:o.map(s=>Array.isArray(s)?s[0]:(i===void 0?void 0:s.cells?.[i])?.text??"").filter(Boolean),total:o.length}}if(a.type==="list"){let o=(a.items??[]).map(i=>i.title??i.text).filter(Boolean);return{names:o,total:o.length}}if(["row","section","grid","columns"].includes(a.type)){let r=t(a.children??[]);if(r)return r}}};return t(e)??{names:[],total:0}}function pa({detail:e,onClose:t}){let n=(0,Il.useContext)(fu),[a]=(0,Il.useState)(n),r=e.x,o=a&&r!==void 0&&Object.hasOwn(a,r)?a[r]:void 0,i=o?LE(o):{names:[],total:0},{names:l,total:s}=i,u=r!==void 0?_E(e.datum,e.chartTitle,l,s):void 0;return(0,S2.jsx)(k2,{detail:e,onClose:t,info:o,ask:u})}var bn=S(N(),1),wm=12;function DE(e,t,n,a,r){let o=e+wm;o+n>r-2&&(o=Math.max(2,e-wm-n));let i=t-a-wm;return i<-8&&(i=t+14),{left:o,top:i}}function ha({tip:e}){let t=(0,Lr.useRef)(null),[n,a]=(0,Lr.useState)(e);e&&e!==n&&a(e);let r=e??n,o=(0,Lr.useContext)(fu),l=!(0,Lr.useContext)(Et)&&!!o&&r?.key!==void 0&&Object.hasOwn(o,r.key);return(0,Lr.useLayoutEffect)(()=>{let s=t.current;if(!s||!e)return;let u=s.offsetParent,{left:c,top:p}=DE(e.x,e.y,s.offsetWidth,s.offsetHeight,u?.clientWidth??0);s.style.left=`${c}px`,s.style.top=`${p}px`},[e]),(0,bn.jsx)("div",{ref:t,className:`hb-tip${e?" hb-tip-on":""}`,role:"status","aria-live":"polite",children:r&&(0,bn.jsxs)(bn.Fragment,{children:[(0,bn.jsx)("div",{className:"hb-tip-title",children:r.title}),r.rows.map((s,u)=>(0,bn.jsxs)("div",{className:"hb-tip-row",children:[(0,bn.jsx)("i",{style:{background:s.colour}}),(0,bn.jsx)("span",{className:"hb-tip-name",children:s.name}),(0,bn.jsx)("b",{className:"hb-tip-value",children:s.value})]},u)),r.note&&(0,bn.jsx)("div",{className:"hb-tip-note",children:r.note}),l&&(0,bn.jsxs)("div",{className:"hb-tip-more",children:[(0,bn.jsx)("span",{className:"hb-tip-tap",children:"Tap for details"}),(0,bn.jsx)("span",{className:"hb-tip-click",children:"Click for details"})]})]})})}var vi=S(N(),1);function wi({series:e,at:t,unit:n}){return(0,vi.jsx)("div",{className:"hb-legend",children:e.map((a,r)=>{let o=t===void 0?null:a.data[t]??null;return(0,vi.jsxs)("span",{className:"hb-legend-item",children:[(0,vi.jsx)("i",{className:"hb-legend-dot",style:{background:oe(r)}}),Ct(e,r),o!==null&&(0,vi.jsx)("span",{className:"hb-legend-value",children:C(o,a.unit??n)}),a.right&&(0,vi.jsx)("span",{className:"hb-legend-note",children:"(right scale)"})]},r)})})}var Me=S(N(),1);function T2({spec:e,layout:t,gid:n,hover:a}){let{xAt:r,yAt:o,left:i,right:l,top:s,base:u}=t,c=e.series.length===1,p=bm(e)?gi(e.series[0].data).first:null,d=o(0),h=!c&&d>s&&d<u;return(0,Me.jsxs)("g",{children:[t.ticks.length?(0,Me.jsx)(km,{spec:e,layout:t}):(0,Me.jsx)("line",{x1:i,x2:l,y1:u,y2:u,className:"hb-chart-rule"}),h&&(0,Me.jsx)("line",{x1:i,x2:l,y1:d,y2:d,className:"hb-chart-rule-strong",strokeDasharray:"3 3"}),p!==null&&(0,Me.jsx)(UE,{spec:e,layout:t,gid:n,start:p}),e.series.map((f,x)=>{let v=Eo($E(f.data,t));if(!v.length)return null;let g=p!==null?`url(#change-${n})`:oe(x),m=gi(f.data).last;return(0,Me.jsxs)("g",{children:[v.filter(b=>b.pts.length>1).map((b,y)=>(0,Me.jsx)("path",{d:mi(b.pts,e.stepped),fill:"none",stroke:g,strokeWidth:c?2.25:1.75,strokeLinejoin:"round",strokeLinecap:"round",pathLength:1,strokeDasharray:"1",strokeDashoffset:"1",className:"hb-chart-line hb-chart-draw"},y)),v.filter(b=>b.pts.length===1&&b.from!==m).map((b,y)=>(0,Me.jsx)("circle",{cx:b.pts[0][0],cy:b.pts[0][1],r:"2.5",fill:g,className:"hb-chart-dot"},y))]},x)}),t.ends.map(f=>(0,Me.jsxs)("g",{children:[(0,Me.jsx)("circle",{cx:r(f.at),cy:f.dotY,r:"3.5",fill:f.dot,className:"hb-chart-dot"}),(0,Me.jsx)("text",{x:r(f.at)+8,y:f.y+4,className:"hb-chart-end",style:{fill:f.ink},children:f.text})]},f.series)),a!==null&&(0,Me.jsxs)("g",{children:[(0,Me.jsx)(Sm,{layout:t,at:a}),e.series.map((f,x)=>{let v=f.data[a]??null;return v===null?null:(0,Me.jsx)("circle",{cx:r(a),cy:o(v),r:"4",fill:Fd(e,x,v),className:"hb-chart-dot"},x)})]})]})}function km({spec:e,layout:t}){let{left:n,right:a,yAt:r}=t;return(0,Me.jsx)("g",{children:t.ticks.map(o=>(0,Me.jsxs)("g",{children:[(0,Me.jsx)("line",{x1:n,x2:a,y1:r(o),y2:r(o),className:"hb-chart-rule"}),(0,Me.jsx)("text",{x:n-Fe,y:r(o)+4,textAnchor:"end",className:"hb-chart-tick",children:C(o,e.unit)})]},o))})}function HE(e,{xAt:t,yAt:n}){return e.flatMap((a,r)=>a===null?[]:[[t(r),n(a)]])}function $E(e,{xAt:t,yAt:n}){return e.map((a,r)=>a===null?null:[t(r),n(a)])}function UE({spec:e,layout:t,gid:n,start:a}){let{left:r,right:o,top:i,base:l,yAt:s}=t,u=s(a),c=Math.min(1,Math.max(0,(u-i)/(l-i||1))),p=`Start ${C(a,e.series[0].unit??e.unit)}`,d=d2(HE(e.series[0].data,t),r,r+2+Wt(p),u,l);return(0,Me.jsxs)("g",{children:[(0,Me.jsx)("defs",{children:(0,Me.jsxs)("linearGradient",{id:`change-${n}`,gradientUnits:"userSpaceOnUse",x1:"0",x2:"0",y1:i,y2:l,children:[(0,Me.jsx)("stop",{offset:c,style:{stopColor:"var(--hb-good)"}}),(0,Me.jsx)("stop",{offset:c,style:{stopColor:"var(--hb-warn)"}})]})}),(0,Me.jsx)("line",{x1:r,x2:o,y1:u,y2:u,className:"hb-chart-rule-strong",strokeDasharray:"3 3"}),(0,Me.jsx)("text",{x:r+2,y:d,className:"hb-chart-axis hb-chart-halo",children:p})]})}function Sm({layout:e,at:t}){let n=e.xAt(t);return(0,Me.jsx)("line",{x1:n,x2:n,y1:e.top,y2:e.base,className:"hb-chart-rule-strong"})}var me=S(N(),1),jE=2,ki=(e,t)=>e===null||e===t?1:.55;function N2({x:e,width:t,zero:n}){let a=Math.min(4,t);return(0,me.jsx)("rect",{x:e+(t-a)/2,y:n-4,width:a,height:8,rx:"1",className:"hb-chart-gap"})}function Jd({layout:e}){let t=e.yAt(0);return(0,me.jsx)("line",{x1:e.left,x2:e.right,y1:t,y2:t,className:"hb-chart-rule-strong"})}function A2({spec:e,layout:t,hover:n}){let{xAt:a,yAt:r,bar:o}=t,i=e.series.length,l=r(0);return(0,me.jsxs)("g",{children:[e.series.map((s,u)=>s.data.map((c,p)=>{let d=a(p)-o*i/2+u*o,h=i>1?o-jE:o;if(c===null)return(0,me.jsx)("g",{opacity:ki(n,p),children:(0,me.jsx)(N2,{x:d,width:h,zero:l})},`${u}-${p}`);let f=r(c);return(0,me.jsxs)("g",{opacity:ki(n,p),children:[(0,me.jsx)("path",{d:pu(d,h,l,f),fill:oe(u),className:"hb-chart-bar"}),t.valueLabels&&(0,me.jsx)("text",{x:d+h/2,y:c<0?f+14:f-6,textAnchor:"middle",className:"hb-chart-value",children:C(c,s.unit??e.unit)})]},`${u}-${p}`)})),(0,me.jsx)(Jd,{layout:t})]})}function C2({bands:e,layout:t,hover:n}){let{xAt:a,yAt:r,bar:o}=t;return(0,me.jsxs)("g",{children:[e.map((i,l)=>i.map((s,u)=>s===null||s.from===s.to?null:(0,me.jsx)("rect",{x:a(u)-o/2,y:Math.min(r(s.from),r(s.to)),width:o,height:Math.max(Math.abs(r(s.from)-r(s.to))-2,1),rx:"3",fill:oe(l),opacity:ki(n,u)},`${l}-${u}`))),(0,me.jsx)(Jd,{layout:t})]})}function E2({spec:e,layout:t,hover:n}){let{xAt:a,yAt:r,bar:o}=t,i=r(0);return(0,me.jsxs)("g",{children:[e.series[0].data.map((l,s)=>l===null?(0,me.jsx)("g",{opacity:ki(n,s),children:(0,me.jsx)(N2,{x:a(s)-o/2,width:o,zero:i})},s):(0,me.jsx)("path",{d:pu(a(s)-o/2,o,i,r(l)),fill:oe(0),opacity:ki(n,s),className:"hb-chart-bar"},s)),(0,me.jsx)(Jd,{layout:t}),e.series.slice(1).map((l,s)=>{let u=t.yOf(l),c=l.data.map((h,f)=>h===null?null:[a(f),u(h)]),p=Eo(c);if(!p.length)return null;let d=oe(s+1);return(0,me.jsxs)("g",{children:[p.filter(h=>h.pts.length>1).map((h,f)=>(0,me.jsx)("path",{d:mi(h.pts,e.stepped),fill:"none",stroke:d,strokeWidth:"2.25",strokeLinejoin:"round",strokeLinecap:"round"},f)),p.flatMap(h=>h.pts).map(([h,f],x)=>(0,me.jsx)("circle",{cx:h,cy:f,r:"3.5",fill:d,className:"hb-chart-dot"},x))]},s)})]})}function M2({spec:e,layout:t,hover:n}){let{xAt:a,yAt:r,slot:o}=t,i=r(0),l=Math.max(o-1,1),s=e.series[0].unit??e.unit;return(0,me.jsxs)("g",{children:[e.series[0].data.map((u,c)=>u===null?null:(0,me.jsxs)("g",{opacity:ki(n,c),children:[u!==0&&(0,me.jsx)("rect",{x:a(c)-l/2,y:Math.min(r(u),i),width:l,height:Math.max(Math.abs(i-r(u)),1),rx:"2",fill:oe(0),className:"hb-chart-bar"}),t.valueLabels&&(0,me.jsx)("text",{x:a(c),y:r(u)-6,textAnchor:"middle",className:"hb-chart-value",children:C(u,s)})]},c)),(0,me.jsx)(Jd,{layout:t})]})}function R2({spec:e,layout:t,hover:n}){let{xAt:a,yAt:r,bar:o,left:i,right:l,base:s}=t;return(0,me.jsxs)("g",{children:[(0,me.jsx)("line",{x1:i,x2:l,y1:s,y2:s,className:"hb-chart-rule"}),(e.series[0].span??[]).map((u,c)=>{if(!u||u.low===null&&u.high===null&&u.now===null)return null;let p=a(c),d=u.low,h=u.high;return(0,me.jsxs)("g",{opacity:ki(n,c),children:[d!==null&&h!==null&&(0,me.jsx)("rect",{x:p-o/2,y:r(h),width:o,height:Math.max(r(d)-r(h),1),rx:"3",fill:oe(0),className:"hb-chart-band"}),u.now!==null&&(0,me.jsx)("circle",{cx:p,cy:r(u.now),r:"4",fill:oe(0),className:"hb-chart-dot"})]},c)})]})}var Dr=S(N(),1);function B2({bands:e,layout:t}){return(0,Dr.jsxs)("g",{children:[(0,Dr.jsx)("line",{x1:t.left,x2:t.right,y1:t.base,y2:t.base,className:"hb-chart-rule"}),e.map((n,a)=>(0,Dr.jsx)(IE,{bands:n,layout:t,colour:oe(a)},a))]})}function IE({bands:e,layout:t,colour:n}){let a=e.map((r,o)=>r===null?null:[t.xAt(o),t.yAt(r.to)]);return(0,Dr.jsx)("g",{children:Eo(a).filter(r=>r.pts.length>1).map((r,o)=>{let i=r.pts.map((u,c)=>t.yAt(e[r.from+c].from)),l=mi(r.pts.map(([u],c)=>[u,i[c]]).reverse()).replace(/^M/,"L"),s=mi(r.pts);return(0,Dr.jsxs)("g",{children:[(0,Dr.jsx)("path",{d:`${s} ${l} Z`,fill:n,fillOpacity:".3"}),(0,Dr.jsx)("path",{d:s,fill:"none",stroke:n,strokeWidth:"2",strokeLinejoin:"round",strokeLinecap:"round"})]},o)})})}var fa=S(j(),1);function O2(e){let t=e.series.flatMap(o=>o.data.filter(i=>i!==null)),n=Math.min(0,...t),a=Math.max(0,...t),r=a-n||1;return{lo:n,hi:a,span:r,zeroAt:-n/r*100}}function z2(e,t,n){let a=Math.max(Math.abs(e)/t*100,1.5);return{left:e<0?n-a:n,width:a}}var Ze=S(N(),1);function _2({spec:e}){let[t,n]=(0,fa.useState)(null),[a,r]=(0,fa.useState)(null),[o,i]=(0,fa.useState)(null),l=(0,fa.useContext)(Et),s=(0,fa.useRef)(null),u=(0,fa.useRef)(null),c=(0,fa.useRef)([]),{lo:p,span:d,zeroAt:h}=O2(e),f=e.series.length===1,x=p<0,v=(E,H)=>!f||!x?oe(E):H>=0?"var(--hb-good)":"var(--hb-warn)",g=E=>e.series[E].unit??e.unit,m=E=>z2(E,d,h);function b(E){let H=[];return e.series.forEach(($,A)=>{let Y=$.data[E]??null;Y!==null&&H.push({colour:v(A,Y),name:Ct(e.series,A),value:C(Y,g(A),{full:!0})})}),H}function y(E){r(E);let H=E===null?null:c.current[E];if(E===null||!H||!s.current)return n(null);let $=h;e.series.forEach(xe=>{let je=xe.data[E]??null;if(je===null)return;let{left:I,width:F}=m(je);$=Math.max($,I+F)});let A=H.getBoundingClientRect(),Y=s.current.getBoundingClientRect();n({x:A.left-Y.left+A.width*$/100,y:A.top-Y.top,title:String(e.x[E]),rows:b(E),key:String(e.x[E])})}function w(E){y(E),!l&&i({at:E,detail:{datum:String(e.x[E]),x:String(e.x[E]),chartTitle:e.title,kind:da.hbar,rows:b(E),source:e.source}})}let k=()=>{i(null),u.current?.focus()},T=E=>{(E!==null||!o)&&y(E)},B=E=>a===null||a===E?1:.55,O=E=>({onPointerEnter:()=>T(E),onPointerDown:()=>T(E),onClick:()=>w(E)});return(0,Ze.jsxs)(Ze.Fragment,{children:[(0,Ze.jsxs)("figure",{className:"hb-card hb-chart",children:[(0,Ze.jsx)("figcaption",{className:"hb-chart-title",children:e.title??e.series[0].name??"Chart"}),!f&&(0,Ze.jsx)(wi,{series:e.series}),(0,Ze.jsxs)("div",{ref:s,className:"hb-hbar-box",children:[(0,Ze.jsx)("div",{ref:u,className:`hb-hbar-grid${f?"":" hb-hbar-many"}`,role:"img","aria-label":Hl(e),style:e.height?{minHeight:e.height}:void 0,...ca(e.x.length,a,T,!0,()=>a!==null&&w(a)),onPointerLeave:()=>T(null),children:e.x.map((E,H)=>(0,Ze.jsxs)(fa.Fragment,{children:[(0,Ze.jsx)("div",{className:"hb-hbar-label",...O(H),children:E}),(0,Ze.jsx)("div",{className:"hb-hbar-tracks",ref:$=>{c.current[H]=$},...O(H),children:e.series.map(($,A)=>{let Y=$.data[H]??null,xe=Y===null?null:m(Y);return(0,Ze.jsxs)("div",{className:"hb-hbar-track",children:[x&&(0,Ze.jsx)("div",{className:"hb-hbar-zero",style:{left:`${h}%`}}),Y!==null&&xe&&(0,Ze.jsx)("div",{className:"hb-hbar-bar",style:{left:`${xe.left}%`,width:`${xe.width}%`,background:v(A,Y),opacity:B(H)}})]},A)})}),(0,Ze.jsx)("div",{className:"hb-hbar-values",...O(H),children:e.series.map(($,A)=>{let Y=$.data[H]??null,xe=f&&x&&Y!==null?Y>=0?" hb-hbar-up":" hb-hbar-down":"";return(0,Ze.jsx)("span",{className:`hb-hbar-value${xe}`,children:Y===null?"\u2013":C(Y,g(A))},A)})})]},H))}),(0,Ze.jsx)(ha,{tip:t})]}),e.xLabel&&(0,Ze.jsx)("div",{className:"hb-chart-axis-note",children:e.xLabel}),e.caveat&&(0,Ze.jsx)("div",{className:"hb-chart-caveat",children:e.caveat}),e.source&&(0,Ze.jsx)("div",{className:"hb-chart-source",children:e.source})]}),o&&(0,Ze.jsx)(pa,{detail:o.detail,onClose:k})]})}var en=(e,t,n)=>Math.min(n,Math.max(t,e)),mu=e=>e.filter(t=>typeof t=="number"&&isFinite(t)),Oo=e=>e.series[0]?.unit??e.unit;function gu(e,t,n=11){if(Wt(e,n)<=t)return e;let a=Math.max(1,Math.floor(t/(n*.6))-1);return a>=e.length?e:`${e.slice(0,a).trimEnd()}\u2026`}function YE(e,t){let n=C(Math.abs(e),t);return e>0?`+${n}`:e<0?`\u2212${n}`:n}var dr=(e,t=11)=>e.reduce((n,a)=>Math.max(n,Wt(a,t)),0);function GE(e,t){return t<=1?"var(--hb-accent)":e===0?"var(--hb-bad)":e===t-1?"var(--hb-good)":"var(--hb-warn)"}function L2(e,t){let n=e.series[0]?.data[0]??null,a=typeof n=="number"&&isFinite(n)?n:null,r=typeof e.min=="number"?e.min:0,o=typeof e.target=="number"?e.target:void 0,i=typeof e.max=="number"&&e.max>r?e.max:Math.max(r+1,a??0,o??0),l=g=>en((g-r)/(i-r||1),0,1),s=en(Math.round(Math.min(t/2,150)*.2),12,26),u=Math.max(40,Math.min(t/2-s/2-4,150)),c=t/2,p=Math.round(u+s/2+6),d=(g,m=u)=>{let b=Math.PI*(1-g);return[c+m*Math.cos(b),p-m*Math.sin(b)]},h=(g,m)=>{let[b,y]=d(g),[w,k]=d(m);return`M ${b.toFixed(2)} ${y.toFixed(2)} A ${u} ${u} 0 0 1 ${w.toFixed(2)} ${k.toFixed(2)}`},f=(e.bands??[]).map(l),x=f.map((g,m)=>({from:m===0?0:f[m-1],to:g,tone:GE(m,f.length)})).filter(g=>g.to>g.from),v=p+s/2+16;return{W:t,H:v+6,cx:c,cy:p,R:u,sw:s,min:r,max:i,value:a,target:o,t:l,pt:d,arc:h,bands:x,bigSize:Math.round(en(u*.34,20,36)),minLabel:{x:d(0)[0]-s/2,y:v,text:C(r,e.unit),anchor:"start"},maxLabel:{x:d(1)[0]+s/2,y:v,text:C(i,e.unit),anchor:"end"}}}function D2(e,t){let n=e.x.map(String),a=Math.max(n.length,1),r=e.series.slice(0,3),o=en(Math.round(e.height??t*.72),280,440),i=Math.min(120,dr(n)+12),l=Math.max(60,Math.min(o/2-28,t/2-i)),s=t/2,u=o/2,c=(x,v)=>{let g=Math.PI*2*x/a-Math.PI/2;return[s+Math.cos(g)*v,u+Math.sin(g)*v]},p=Math.max(1,...r.flatMap(x=>mu(x.data))),d=Fn(0,p,4).at(-1),h=n.map((x,v)=>{let[g,m]=c(v,l),b=Math.PI*2*v/a-Math.PI/2,y=Math.cos(b),w=Math.sin(b),k=Math.abs(y)<.25?"middle":y>0?"start":"end",[T,B]=c(v,l+10);return{i:v,label:x,x:g,y:m,lx:T,ly:w<-.5?B-4:w>.5?B+12:B+4,anchor:k}}),f=r.map(x=>({points:n.map((v,g)=>{let m=x.data[g];return c(g,l*en(typeof m=="number"?m/d:0,0,1))})}));return{W:t,H:o,cx:s,cy:u,R:l,n:a,top:u-l,niceMax:d,axes:h,polys:f,at:c,rings:[.25,.5,.75,1].map(x=>({f:x,label:C(d*x,Oo(e))}))}}function H2(e,t){let n=e.series[0]?.data??[],a=e.x.map((w,k)=>({src:k,label:String(w),v:n[k]})).filter(w=>typeof w.v=="number"&&w.v>0).sort((w,k)=>k.v-w.v),r=a.reduce((w,k)=>w+k.v,0),o=Fn(0,a[0]?.v??1,4),i=o[o.length-1],l=Oo(e),s=Math.round(dr(o.map(w=>C(w,l))))+Fe+6,u=t-44,c=22,p=en(Math.round(e.height??280),200,480),d=p-36,h=Math.max(a.length,1),f=(u-s)/h,x=w=>d-w/i*(d-c),v=w=>d-w*(d-c),g=dr(a.map(w=>w.label)),m=f>=Math.min(g,96)?1:Math.ceil(56/f),b=0,y=a.map((w,k)=>{b+=w.v;let T=r>0?b/r:0;return{src:w.src,label:w.label,text:gu(w.label,Math.max(f-2,36)),shown:k%m===0,v:w.v,cum:T,share:r>0?w.v/r:0,x:s+f*(k+.5),w:en(f*.62,8,64),barTop:x(w.v),cumY:v(T),valueLabel:C(w.v,l)}});return{W:t,H:p,left:s,right:u,top:c,base:d,slot:f,ticks:o,cumTicks:[0,.25,.5,.75,1],yAt:x,cumAt:v,items:y}}function $2(e,t){let n=e.series[0]?.data??[],a=mu(n),r=a.length?a.reduce((E,H)=>E+H,0)/a.length:0,o=a.slice(1).map((E,H)=>Math.abs(E-a[H])),i=o.length?2.66*o.reduce((E,H)=>E+H,0)/o.length:0,l=r+i,s=r-i,u=Oo(e),c=Fn(Math.min(s,...a),Math.max(l,...a),4),p=c[0],d=c[c.length-1],h=[`UCL ${C(l,u)}`,`mean ${C(r,u)}`,`LCL ${C(s,u)}`],f=Math.round(dr(c.map(E=>C(E,u))))+Fe+6,x=t-Math.round(dr(h))-14,v=14,g=en(Math.round(e.height??260),180,480),m=g-32,b=e.x.length,y=E=>m-(E-p)/(d-p||1)*(m-v),w=E=>b<=1?(f+x)/2:f+E/(b-1)*(x-f),k=n.flatMap((E,H)=>typeof E=="number"&&isFinite(E)?[{i:H,v:E,x:w(H),y:y(E),out:i>0&&E>l?"above":i>0&&E<s?"below":null}]:[]),[T,B,O]=Vd([y(l),y(r),y(s)],13);return{W:t,H:g,left:f,right:x,top:v,base:m,mean:r,ucl:l,lcl:s,meanY:y(r),uclY:y(l),lclY:y(s),limitLabels:[{text:h[0],y:T},{text:h[1],y:B},{text:h[2],y:O}],ticks:c,yAt:y,xAt:w,points:k,outside:k.filter(E=>E.out).length,xLabels:qd(b,b>1?(x-f)/(b-1):0,56)}}function U2(e,t){let n=e.series[0]?.data??[],a=e.series[1]?.data??[],r=e.x.length>0&&e.x.every(om),o=e.x.map((A,Y)=>({i:Y,x:r?Number(A):Y,y:n[Y],s:a[Y]})).filter(A=>typeof A.y=="number"&&isFinite(A.y)),i=Oo(e),l=Fn(Math.min(...o.map(A=>A.y),0),Math.max(...o.map(A=>A.y),1),4),s=Math.round(dr(l.map(A=>C(A,i))))+Fe+8,u=t-10,c=20,p=en(Math.round(e.height??t*.55),260,440),d=p-34,h=en(t*.05,14,28),f=5,x=Math.max(1,...o.map(A=>typeof A.s=="number"?A.s:0)),v=Math.min(...o.map(A=>A.x)),g=Math.max(...o.map(A=>A.x)),m=Math.min(...o.map(A=>A.y)),b=Math.max(...o.map(A=>A.y)),y=A=>g===v?(s+u)/2:s+h+(A-v)/(g-v)*(u-s-2*h),w=A=>b===m?(c+d)/2:d-h-(A-m)/(b-m)*(d-c-2*h),k=A=>typeof A=="number"&&A>0?f+Math.sqrt(A/x)*(h-f):6,T=new Set(o.slice().sort((A,Y)=>(Y.s??0)-(A.s??0)).slice(0,8).map(A=>A.i)),B=im(e),O=o.map(A=>{let Y=B[A.i];return{i:A.i,x:A.x,y:A.y,size:typeof A.s=="number"?A.s:null,cx:y(A.x),cy:w(A.y),r:k(A.s??null),name:Y,showName:!!Y&&(o.length<=12||T.has(A.i))}}),E=(A,Y,xe)=>{let je=A.filter(I=>I>=Y&&I<=xe);return je.length>=2?je:[Y,xe]},H=r?E(Fn(v,g,4),v,g).map(A=>({text:C(A),x:y(A)})):O.filter((A,Y,xe)=>Y%Math.max(1,Math.ceil(64/((u-s)/Math.max(xe.length,1))))===0).map(A=>({text:gu(String(e.x[A.i]),72),x:A.cx})),$=E(Fn(m,b,4),m,b).map(A=>({v:A,y:w(A),text:C(A,i)}));return{W:t,H:p,left:s,right:u,top:c,base:d,rMax:h,numericX:r,dots:O,xTicks:H,yTicks:$}}function Tm(e,t){if(!e.length)return 0;let n=(e.length-1)*t,a=Math.floor(n),r=e[Math.min(a+1,e.length-1)];return e[a]+(r-e[a])*(n-a)}function j2(e,t){let n=e.series.map((v,g)=>({label:String(e.x[g]??v.name??`Group ${g+1}`),v:mu(v.data).sort((m,b)=>m-b)})).filter(v=>v.v.length),a=n.flatMap(v=>v.v),r=Oo(e),o=Fn(Math.min(...a),Math.max(...a),4),i=o[0],l=o[o.length-1],s=Math.round(dr(o.map(v=>C(v,r))))+Fe+6,u=t-10,c=14,p=en(Math.round(e.height??280),200,480),d=p-32,h=(u-s)/Math.max(n.length,1),f=v=>d-(v-i)/(l-i||1)*(d-c),x=n.map((v,g)=>({label:v.label,n:v.v.length,min:v.v[0],q1:Tm(v.v,.25),med:Tm(v.v,.5),q3:Tm(v.v,.75),max:v.v[v.v.length-1],x:s+h*(g+.5),w:en(h*.5,14,72)}));return{W:t,H:p,left:s,right:u,top:c,base:d,ticks:o,yAt:f,groups:x}}function I2(e,t){let n=e.series[0]?.data??[],a=e.x.map((h,f)=>({src:f,label:String(h),v:n[f]})).filter(h=>typeof h.v=="number"&&h.v>=0),r=Math.max(1,...a.map(h=>h.v)),o=Math.round(en(dr(a.map(h=>h.label))+4,56,t*.3)),i=o+12,l=t-56,s=Math.max(l-i,40),u=i+s/2,c=38,p=26,d=Oo(e);return{W:t,H:a.length*c+8,labelW:o,convX:t-4,rowH:c,barH:p,rows:a.map((h,f)=>{let x=f>0?a[f-1].v:h.v,v=Math.max(4,h.v/r*s),g=C(h.v,d);return{src:h.src,label:h.label,text:gu(h.label,o),v:h.v,conv:f>0&&x>0?Math.round(h.v/x*100):null,ofFirst:a[0].v>0?h.v/a[0].v:null,y:4+f*c,x:u-v/2,w:v,valueText:g,inside:v>=Wt(g,12)+14}})}}function Y2(e,t){let n=e.series[0]?.data??[],a=e.series[1]?.data??[],r=e.bands??[],o=Math.max(1,...mu([...n,...a]),...r),i=Fn(0,o,4),l=i[i.length-1],s=Oo(e),u=e.x.map((b,y)=>{let w=n[y],k=a[y];return`${typeof w=="number"?C(w,s):"\u2013"}${typeof k=="number"?` / ${C(k,s)}`:""}`}),c=Math.round(en(dr(e.x.map(String))+4,56,t*.3)),p=Math.round(dr(u,12))+8,d=c+12,h=Math.max(t-p-12,d+40),f=b=>d+en(b,0,l)/l*(h-d),x=36,v=e.x.map((b,y)=>{let w=typeof n[y]=="number"&&isFinite(n[y])?n[y]:null,k=typeof a[y]=="number"&&isFinite(a[y])?a[y]:null;return{i:y,label:String(b),text:gu(String(b),c),y:4+y*x,x:d,barW:w===null?0:f(w)-d,value:w,target:k,targetX:k===null?null:f(k),valueText:u[y],hit:w!==null&&k!==null&&w>=k}}),g=r.map((b,y)=>({from:y===0?0:r[y-1],to:b})).filter(b=>b.to>b.from),m=4+v.length*x+10;return{W:t,H:m+10,x0:d,x1:h,labelW:c,valueW:p,rowH:x,rows:v,bands:g.map(b=>({from:f(b.from),to:f(b.to)})),ticks:i.map(b=>({text:C(b,s),x:f(b)})),axisY:m}}function bu(e,t,n){if(e.length===1){n.push(t);return}let a=e.reduce((u,c)=>u+c,0)||1,r=0,o=1;for(let u=0;u<e.length-1;u++)if(r+=e[u],r>=a/2){o=u+1;break}let i=e.slice(0,o).reduce((u,c)=>u+c,0)/a,l=e.slice(0,o),s=e.slice(o);t.w>=t.h?(bu(l,{...t,w:t.w*i},n),bu(s,{...t,x:t.x+t.w*i,w:t.w*(1-i)},n)):(bu(l,{...t,h:t.h*i},n),bu(s,{...t,y:t.y+t.h*i,h:t.h*(1-i)},n))}function G2(e,t){let n=e.series[0]?.data??[],a=e.change??null,r=a!==null,o=e.x.map((f,x)=>({i:x,label:String(f),w:n[x]??null})).filter(f=>typeof f.w=="number"&&f.w>0).sort((f,x)=>x.w-f.w),i=en(Math.round(e.height??t*.56),240,420),l=[];o.length&&bu(o.map(f=>f.w),{x:0,y:0,w:t,h:i},l);let s=o.reduce((f,x)=>f+x.w,0)||1,u=o[0]?.w??1,c=Math.max(0,...mu(a??[]).map(Math.abs)),p=e.changeUnit??"%",d=Oo(e),h=o.map((f,x)=>{let v=a?a[f.i]??null:null,g=l[x],m=g.x+1,b=g.y+1,y=Math.max(g.w-2,1),w=Math.max(g.h-2,1),k=r?v===null||c===0?0:Math.min(1,Math.abs(v)/c):f.w/u,T=(xe,je)=>`color-mix(in srgb, var(${xe}) ${Math.round(je)}%, var(--hb-surface))`,B=r?v===null||v===0?"var(--hb-well)":T(v>0?"--hb-good":"--hb-bad",16+54*k):T("--hb-accent",14+34*k),O=v===null?"":YE(v,p),E=e.sizeBy==="move"?"":C(f.w,d),H=r?O:E,$=f.w/s,A=y>=46&&w>=24,Y=[f.label,O,E?`size ${E}`:"",`${Math.round($*1e3)/10}% of the whole`].filter(Boolean).join(" \xB7 ");return{i:f.i,label:f.label,x:m,y:b,w:y,h:w,weight:f.w,change:v,changeText:O,weightText:E,share:$,fill:B,depth:k,showLabel:A,showSecond:A&&!!H&&w>=42&&y>=54,text:gu(f.label,y-14,12),second:H,tip:Y}});return{W:t,H:i,heat:r,tiles:h,maxAbs:c}}var ba=S(j(),1);var On=S(N(),1);function Mt(e,t){let n=(0,ba.useRef)(null),a=(0,ba.useRef)(null),r=Jt(n),[o,i]=(0,ba.useState)(null),[l,s]=(0,ba.useState)(null),u=(0,ba.useContext)(Et),c=(0,ba.useRef)(null),p=(0,ba.useMemo)(()=>t(r),[e,r]),d=w=>{let k=a.current?.getBoundingClientRect();return!k||!k.width||!k.height?null:p.locate((w.clientX-k.left)/k.width*r,(w.clientY-k.top)/k.height*p.H)},h=(0,ba.useMemo)(()=>new Set(Hd(e)),[e]),f=w=>{let k=p.tip(w);return k&&{...k,key:h.has(k.title)?k.title:void 0}},x=o===null?null:f(o),v=w=>{let k=f(w);return k&&{datum:k.title,x:k.key,chartTitle:e.title,kind:da[e.type],rows:k.rows,note:p.note?.(w)??k.note,source:e.source}},g=w=>{let k=w===null?null:v(w);k&&!u&&s(k)},m=()=>{s(null),a.current?.focus()},b=w=>{(w!==null||!l)&&i(w)},y={ref:a,...ca(p.n,o,b,p.vertical??!1,()=>g(o)),onPointerDown:w=>{c.current={x:w.clientX,y:w.clientY},i(d(w))},onPointerMove:w=>{(w.buttons||w.pointerType==="mouse")&&i(d(w))},onPointerLeave:()=>b(null),onClick:w=>{let k=c.current;k&&Math.abs(w.clientX-k.x)+Math.abs(w.clientY-k.y)<8&&g(d(w))}};return{plot:n,width:r,hover:o,tip:x,drill:l,close:m,svgProps:y,m:p}}function Rt({spec:e,fallback:t,frame:n,height:a,label:r,children:o,legend:i,note:l}){return(0,On.jsxs)(On.Fragment,{children:[(0,On.jsxs)("figure",{className:`hb-card hb-chart hb-stat hb-stat-${e.type}`,children:[(0,On.jsx)("figcaption",{className:"hb-chart-head",children:(0,On.jsx)("span",{className:"hb-chart-title",children:e.title??e.series[0]?.name??t})}),(0,On.jsxs)("div",{ref:n.plot,className:"hb-chart-plot",children:[(0,On.jsx)("svg",{...n.svgProps,width:"100%",height:a,viewBox:`0 0 ${n.width} ${a}`,className:"hb-chart-svg",role:"img","aria-label":r,children:o}),(0,On.jsx)(ha,{tip:n.tip})]}),i,l,e.caveat&&(0,On.jsx)("div",{className:"hb-chart-caveat",children:e.caveat}),e.source&&(0,On.jsx)("div",{className:"hb-chart-source",children:e.source})]}),n.drill&&(0,On.jsx)(pa,{detail:n.drill,onClose:n.close})]})}var zn=(e,t)=>e===null||e===t?1:.55;var ma=S(N(),1);function X2({spec:e}){let t=Mt(e,o=>{let i=L2(e,o),l=i.value!==null&&i.target!==void 0&&i.value>=i.target,s=l?"var(--hb-good)":"var(--hb-accent)",u=f=>i.pt(i.t(f)),c=`${C(i.min,e.unit)} to ${C(i.max,e.unit)}`,p=i.value!==null&&i.target!==void 0?l?`${C(i.value-i.target,e.unit)} past the target`:`${C(i.target-i.value,e.unit)} short of the target`:void 0,d=[];if(i.value!==null){let[f,x]=u(i.value);d.push({x:f,y:x,title:e.title??"Gauge",rows:[{colour:s,name:"Value",value:C(i.value,e.unit)},...i.target!==void 0?[{colour:"var(--hb-ink)",name:"Target",value:C(i.target,e.unit)}]:[],{colour:"var(--hb-line-strong)",name:"Scale",value:c}],note:p})}if(i.target!==void 0){let[f,x]=u(i.target);d.push({x:f,y:x,title:"Target",rows:[{colour:"var(--hb-ink)",name:"Target",value:C(i.target,e.unit)},...i.value!==null?[{colour:s,name:"Value",value:C(i.value,e.unit)}]:[]],note:p})}let h=(f,x)=>{if(i.target!==void 0){let[v,g]=u(i.target);if(Math.hypot(v-f,g-x)<=14&&i.value!==null)return 1}return i.value!==null&&x<=i.cy+16&&Math.hypot(f-i.cx,x-i.cy)<=i.R+i.sw/2+6?0:null};return{...i,n:d.length,locate:h,tip:f=>d[f]??null,tone:s}}),n=t.m,[a,r]=n.target===void 0?[null,null]:[n.pt(n.t(n.target),n.R-n.sw/2-3),n.pt(n.t(n.target),n.R+n.sw/2+3)];return(0,ma.jsx)(Rt,{spec:e,fallback:"Gauge",frame:t,height:n.H,label:XE(e,n.value,n.min,n.max,n.target),children:(0,ma.jsxs)("g",{"aria-hidden":"true",children:[(0,ma.jsx)("path",{className:"hb-gauge-track",d:n.arc(0,1),stroke:"var(--hb-line)",fill:"none",strokeWidth:n.sw,strokeLinecap:"round"}),n.bands.map((o,i)=>(0,ma.jsx)("path",{className:"hb-gauge-band",d:n.arc(o.from,o.to),stroke:o.tone,strokeOpacity:.3,fill:"none",strokeWidth:n.sw},i)),n.value!==null&&n.t(n.value)>0&&(0,ma.jsx)("path",{className:"hb-gauge-value",d:n.arc(0,n.t(n.value)),stroke:n.tone,fill:"none",strokeWidth:n.sw,strokeLinecap:"round",opacity:t.hover===0||t.hover===null?1:.7}),a&&r&&(0,ma.jsx)("line",{className:"hb-gauge-target",x1:a[0],y1:a[1],x2:r[0],y2:r[1],stroke:"var(--hb-ink)",strokeWidth:3,strokeLinecap:"round"}),(0,ma.jsx)("text",{className:"hb-gauge-big",x:n.cx,y:n.cy-4,textAnchor:"middle",style:{fontSize:n.bigSize},children:n.value===null?"\u2013":C(n.value,e.unit)}),n.target!==void 0&&(0,ma.jsxs)("text",{className:"hb-gauge-sub",x:n.cx,y:n.cy+14,textAnchor:"middle",children:["target ",C(n.target,e.unit)]}),(0,ma.jsx)("text",{className:"hb-gauge-min hb-chart-axis",x:n.minLabel.x,y:n.minLabel.y,textAnchor:n.minLabel.anchor,children:n.minLabel.text}),(0,ma.jsx)("text",{className:"hb-gauge-max hb-chart-axis",x:n.maxLabel.x,y:n.maxLabel.y,textAnchor:n.maxLabel.anchor,children:n.maxLabel.text})]})})}function XE(e,t,n,a,r){let o=t===null?"no value":C(t,e.unit);return`${e.title||"Gauge"}: ${o} on a scale ${C(n,e.unit)} to ${C(a,e.unit)}${r!==void 0?`, target ${C(r,e.unit)}`:""}`}var _n=S(N(),1);function q2({spec:e}){let t=Mt(e,a=>{let r=Y2(e,a),o=e.series[0]?.unit??e.unit;return{...r,n:r.rows.length,vertical:!0,locate:(i,l)=>{let s=Math.floor((l-4)/r.rowH);return s>=0&&s<r.rows.length?s:null},tip:i=>{let l=r.rows[i];if(!l)return null;let s=l.value!==null&&l.target!==null?l.hit?`${C(l.value-l.target,o)} past the target`:`${C(l.target-l.value,o)} short of the target`:void 0;return{x:l.x+Math.max(l.barW,4),y:l.y+4,title:l.label,note:s,rows:[{colour:l.hit?"var(--hb-good)":"var(--hb-accent)",name:e.series[0]?.name??"Actual",value:l.value===null?"\u2013":C(l.value,o)},...l.target!==null?[{colour:"var(--hb-ink)",name:e.series[1]?.name??"Target",value:C(l.target,o)}]:[]]}}}}),n=t.m;return(0,_n.jsx)(Rt,{spec:e,fallback:"Bullet",frame:t,height:n.H,label:`${e.title??"Bullet"}: ${n.rows.map(a=>`${a.label} ${a.valueText}`).join(", ")}`,children:(0,_n.jsxs)("g",{"aria-hidden":"true",children:[n.ticks.map((a,r)=>(0,_n.jsxs)("g",{children:[(0,_n.jsx)("line",{x1:a.x,x2:a.x,y1:4,y2:n.axisY-8,className:"hb-chart-rule"}),(0,_n.jsx)("text",{x:a.x,y:n.axisY+6,textAnchor:"middle",className:"hb-chart-tick",children:a.text})]},r)),n.rows.map((a,r)=>(0,_n.jsxs)("g",{opacity:zn(t.hover,r),children:[(0,_n.jsx)("text",{className:"hb-chart-axis hb-bullet-label",x:0,y:a.y+18,children:a.text}),(0,_n.jsx)("rect",{className:"hb-bullet-track",x:n.x0,y:a.y+6,width:n.x1-n.x0,height:18,rx:3,fill:"var(--hb-well)"}),n.bands.map((o,i)=>(0,_n.jsx)("rect",{className:"hb-bullet-band",x:o.from,y:a.y+6,width:o.to-o.from,height:18,fill:"var(--hb-ink)",fillOpacity:.05+.05*(i+1)},i)),a.value!==null&&(0,_n.jsx)("rect",{className:"hb-bullet-value",x:n.x0,y:a.y+11,width:Math.max(a.barW,0),height:8,rx:2,fill:a.hit?"var(--hb-good)":"var(--hb-accent)"}),a.targetX!==null&&(0,_n.jsx)("line",{className:"hb-bullet-target",x1:a.targetX,x2:a.targetX,y1:a.y+3,y2:a.y+27,stroke:"var(--hb-ink)",strokeWidth:3,strokeLinecap:"round"}),(0,_n.jsx)("text",{className:"hb-chart-value hb-bullet-num",x:n.W,y:a.y+19,textAnchor:"end",children:a.valueText})]},r))]})})}var pr=S(N(),1);function V2({spec:e}){let t=Mt(e,a=>{let r=I2(e,a),o=e.series[0]?.unit??e.unit;return{...r,n:r.rows.length,vertical:!0,locate:(i,l)=>{let s=Math.floor((l-4)/r.rowH);return s>=0&&s<r.rows.length?s:null},tip:i=>{let l=r.rows[i];if(!l)return null;let s=[l.conv===null?"":`${l.conv}% of the stage before`,l.ofFirst===null||i===0?"":`${Math.round(l.ofFirst*1e3)/10}% of the first`].filter(Boolean).join(" \xB7 ");return{x:l.x+l.w/2,y:l.y,title:l.label,rows:[{colour:"var(--hb-accent)",name:e.series[0]?.name??"Count",value:C(l.v,o)}],note:s||void 0}}}}),n=t.m;return(0,pr.jsx)(Rt,{spec:e,fallback:"Funnel",frame:t,height:n.H,label:`${e.title??"Funnel"}: ${n.rows.map(a=>`${a.label} ${a.valueText}`).join(", ")}`,children:(0,pr.jsx)("g",{"aria-hidden":"true",children:n.rows.map((a,r)=>(0,pr.jsxs)("g",{opacity:zn(t.hover,r),children:[(0,pr.jsx)("text",{className:"hb-chart-axis hb-funnel-label",x:0,y:a.y+n.barH/2+4,children:a.text}),(0,pr.jsx)("rect",{className:"hb-funnel-bar",x:a.x,y:a.y,width:a.w,height:n.barH,rx:4,fill:"var(--hb-accent)",children:(0,pr.jsxs)("title",{children:[a.label,": ",a.valueText]})}),(0,pr.jsx)("text",{className:a.inside?"hb-funnel-value hb-funnel-in":"hb-funnel-value hb-funnel-out",y:a.y+n.barH/2+4.5,x:a.inside?a.x+a.w/2:a.x+a.w+6,textAnchor:a.inside?"middle":"start",fill:a.inside?"var(--hb-on-accent)":"var(--hb-ink)",children:a.valueText}),(0,pr.jsx)("text",{className:"hb-chart-axis hb-funnel-conv",x:n.convX,y:a.y+n.barH/2+4,textAnchor:"end",children:a.conv===null?"":`${a.conv}%`})]},r))})})}var mn=S(N(),1);function K2({spec:e}){let t=Mt(e,r=>{let o=H2(e,r),i=e.series[0]?.unit??e.unit;return{...o,n:o.items.length,locate:(l,s)=>s<o.top-14||s>o.H||l<o.left||l>o.right?null:Math.min(o.items.length-1,Math.max(0,Math.floor((l-o.left)/o.slot))),tip:l=>{let s=o.items[l];return s?{x:s.x,y:s.barTop,title:s.label,rows:[{colour:"var(--hb-accent)",name:e.series[0]?.name??"Count",value:C(s.v,i)}],note:`${Math.round(s.share*100)}% of the total \xB7 ${Math.round(s.cum*100)}% cumulative`}:null}}}),n=t.m,a=n.items.map(r=>`${r.x},${r.cumY}`).join(" ");return(0,mn.jsx)(Rt,{spec:e,fallback:"Pareto",frame:t,height:n.H,label:`${e.title??"Pareto"}: ${n.items.map(r=>`${r.label} ${r.valueLabel}`).join(", ")}; the first ${n.items.length?n.items.findIndex(r=>r.cum>=.8)+1:0} make 80%`,children:(0,mn.jsxs)("g",{"aria-hidden":"true",children:[n.ticks.map(r=>(0,mn.jsxs)("g",{children:[(0,mn.jsx)("line",{x1:n.left,x2:n.right,y1:n.yAt(r),y2:n.yAt(r),className:"hb-chart-rule"}),(0,mn.jsx)("text",{x:n.left-Fe,y:n.yAt(r)+4,textAnchor:"end",className:"hb-chart-tick",children:C(r,e.unit)})]},r)),n.cumTicks.map(r=>(0,mn.jsx)("text",{x:n.right+Fe,y:n.cumAt(r)+4,className:"hb-chart-tick",children:`${Math.round(r*100)}%`},r)),n.items.map((r,o)=>(0,mn.jsxs)("g",{opacity:zn(t.hover,o),children:[(0,mn.jsx)("rect",{className:"hb-pareto-bar",x:r.x-r.w/2,y:r.barTop,width:r.w,height:Math.max(n.base-r.barTop,0),rx:3,fill:"var(--hb-accent)",children:(0,mn.jsx)("title",{children:`${r.label}: ${r.valueLabel} \xB7 ${Math.round(r.cum*100)}% cumulative`})}),(0,mn.jsx)("text",{className:"hb-chart-value",x:r.x,y:r.barTop-5,textAnchor:"middle",children:r.valueLabel}),r.shown&&(0,mn.jsx)("text",{className:"hb-chart-axis",x:r.x,y:n.base+17,textAnchor:"middle",children:r.text})]},o)),(0,mn.jsx)("polyline",{className:"hb-pareto-cum",points:a,fill:"none",stroke:"var(--hb-ink-2)",strokeWidth:2,strokeLinejoin:"round"}),n.items.map((r,o)=>(0,mn.jsx)("circle",{className:"hb-pareto-dot",cx:r.x,cy:r.cumY,r:3.5,fill:"var(--hb-surface)",stroke:"var(--hb-ink-2)",strokeWidth:2},o))]})})}var Ln=S(N(),1),xu=e=>e===0?"var(--hb-accent)":oe(e);function F2({spec:e}){let t=e.series.slice(0,3),n=Mt(e,r=>{let o=D2(e,r);return{...o,n:o.axes.length,locate:(i,l)=>{if(Math.hypot(i-o.cx,l-o.cy)>o.R+90)return null;let s=0,u=1/0;return o.axes.forEach((c,p)=>{let d=Math.abs(Math.atan2(l-o.cy,i-o.cx)-Math.atan2(c.y-o.cy,c.x-o.cx));d>Math.PI&&(d=2*Math.PI-d),d<u&&([s,u]=[p,d])}),s},tip:i=>{let l=o.axes[i];if(!l)return null;let s=Math.max(...t.map(p=>typeof p.data[i]=="number"?p.data[i]:0),0),[u,c]=o.at(i,o.R*Math.min(1,s/o.niceMax));return{x:u,y:c,title:l.label,rows:t.map((p,d)=>({colour:xu(d),name:Ct(t,d),value:typeof p.data[i]=="number"?C(p.data[i],p.unit??e.unit):"\u2013"}))}}}}),a=n.m;return(0,Ln.jsx)(Rt,{spec:e,fallback:"Radar",frame:n,height:a.H,label:`${e.title??"Radar"} across ${e.x.join(", ")}`,legend:t.length>1?(0,Ln.jsx)("div",{className:"hb-legend",children:t.map((r,o)=>(0,Ln.jsxs)("span",{className:"hb-legend-item",children:[(0,Ln.jsx)("i",{className:"hb-legend-dot",style:{background:xu(o)}}),Ct(t,o)]},o))}):void 0,children:(0,Ln.jsxs)("g",{"aria-hidden":"true",children:[a.rings.map(r=>(0,Ln.jsx)("polygon",{fill:"none",className:"hb-chart-rule",strokeWidth:1,points:a.axes.map((o,i)=>a.at(i,a.R*r.f).join(",")).join(" ")},r.f)),a.axes.map(r=>(0,Ln.jsx)("line",{x1:a.cx,y1:a.cy,x2:r.x,y2:r.y,className:"hb-chart-rule",strokeWidth:1},r.i)),a.rings.map(r=>(0,Ln.jsx)("text",{x:a.cx+4,y:a.cy-a.R*r.f-3,className:"hb-chart-tick hb-chart-halo",children:r.label},r.f)),a.polys.map((r,o)=>(0,Ln.jsxs)("g",{children:[(0,Ln.jsx)("polygon",{className:"hb-radar-area",points:r.points.map(i=>i.join(",")).join(" "),fill:xu(o),fillOpacity:.18,stroke:xu(o),strokeWidth:2,strokeLinejoin:"round"}),r.points.map((i,l)=>(0,Ln.jsx)("circle",{cx:i[0],cy:i[1],r:3.5,fill:xu(o),stroke:"var(--hb-surface)",strokeWidth:1.5,opacity:n.hover===null||n.hover===l?1:.55},l))]},o)),a.axes.map(r=>(0,Ln.jsx)("text",{className:"hb-radar-name hb-chart-axis",x:r.lx,y:r.ly,textAnchor:r.anchor,style:n.hover===r.i?{fill:"var(--hb-ink)",fontWeight:600}:void 0,children:r.label},r.i))]})})}var Bt=S(N(),1);function Z2({spec:e}){let t=Mt(e,o=>{let i=$2(e,o),l=e.series[0]?.unit??e.unit;return{...i,n:i.points.length,locate:(s,u)=>{if(u<i.top-10||u>i.H)return null;let c=-1,p=1/0;return i.points.forEach((d,h)=>{let f=Math.abs(d.x-s);f<p&&([c,p]=[h,f])}),c<0?null:c},tip:s=>{let u=i.points[s];return u?{x:u.x,y:u.y,title:String(e.x[u.i]),rows:[{colour:u.out?"var(--hb-bad)":"var(--hb-accent)",name:e.series[0]?.name??"Reading",value:C(u.v,l)}],note:u.out?`${u.out==="above"?"above the upper":"below the lower"} limit (${C(u.out==="above"?i.ucl:i.lcl,l)})`:`within the limits (mean ${C(i.mean,l)})`}:null}}}),n=t.m,a=e.x.length-1,r=o=>o===0&&a>0?"start":o===a&&a>0?"end":"middle";return(0,Bt.jsx)(Rt,{spec:e,fallback:"Control chart",frame:t,height:n.H,label:`${e.title??"Control chart"}: mean ${C(n.mean,e.unit)}, ${n.outside} point${n.outside===1?"":"s"} outside the limits`,note:(0,Bt.jsxs)("div",{className:"hb-chart-axis-note",children:["mean ",C(n.mean,e.unit)," \xB7 UCL ",C(n.ucl,e.unit)," \xB7 LCL ",C(n.lcl,e.unit),n.outside>0?` \xB7 ${n.outside} outside`:""]}),children:(0,Bt.jsxs)("g",{"aria-hidden":"true",children:[n.ticks.map(o=>(0,Bt.jsxs)("g",{children:[(0,Bt.jsx)("line",{x1:n.left,x2:n.right,y1:n.yAt(o),y2:n.yAt(o),className:"hb-chart-rule"}),(0,Bt.jsx)("text",{x:n.left-Fe,y:n.yAt(o)+4,textAnchor:"end",className:"hb-chart-tick",children:C(o,e.unit)})]},o)),(0,Bt.jsx)("line",{className:"hb-control-limit",x1:n.left,x2:n.right,y1:n.uclY,y2:n.uclY,stroke:"var(--hb-warn)",strokeDasharray:"5 4",strokeWidth:1.5}),(0,Bt.jsx)("line",{className:"hb-control-limit",x1:n.left,x2:n.right,y1:n.lclY,y2:n.lclY,stroke:"var(--hb-warn)",strokeDasharray:"5 4",strokeWidth:1.5}),(0,Bt.jsx)("line",{className:"hb-control-mean",x1:n.left,x2:n.right,y1:n.meanY,y2:n.meanY,stroke:"var(--hb-ink-2)",strokeWidth:1.5}),n.limitLabels.map(o=>(0,Bt.jsx)("text",{x:n.right+8,y:o.y+4,className:"hb-chart-tick",children:o.text},o.text)),(0,Bt.jsx)("polyline",{className:"hb-control-line",points:n.points.map(o=>`${o.x},${o.y}`).join(" "),fill:"none",stroke:"var(--hb-accent)",strokeWidth:2,strokeLinejoin:"round"}),n.points.map((o,i)=>o.out?(0,Bt.jsxs)("g",{opacity:zn(t.hover,i),children:[(0,Bt.jsx)("circle",{className:"hb-control-ring",cx:o.x,cy:o.y,r:10,fill:"none",stroke:"var(--hb-bad)",strokeWidth:2}),(0,Bt.jsx)("circle",{className:"hb-control-out",cx:o.x,cy:o.y,r:5.5,fill:"var(--hb-bad)",stroke:"var(--hb-surface)",strokeWidth:1.5})]},o.i):(0,Bt.jsx)("circle",{className:"hb-control-dot",cx:o.x,cy:o.y,r:t.hover===i?5.5:3.5,fill:"var(--hb-accent)",stroke:"var(--hb-surface)",strokeWidth:1.5},o.i)),n.xLabels.map(o=>(0,Bt.jsx)("text",{x:n.xAt(o),y:n.base+19,textAnchor:r(o),className:"hb-chart-axis",children:String(e.x[o])},o))]})})}var gn=S(N(),1);function Q2({spec:e}){let t=Mt(e,i=>{let l=U2(e,i),s=e.series[0]?.unit??e.unit;return{...l,n:l.dots.length,locate:(u,c)=>{let p=-1,d=1/0,h=1/0;return l.dots.forEach((f,x)=>{let v=Math.hypot(f.cx-u,f.cy-c)-f.r;v<=0?f.r<=d&&([p,d,h]=[x,f.r,-1/0]):v<=10&&h!==-1/0&&v<h&&([p,h]=[x,v])}),p<0?null:p},tip:u=>{let c=l.dots[u];return c?{x:c.cx,y:c.cy-c.r,title:c.name??`Point ${c.i+1}`,rows:[...l.numericX?[{colour:"var(--hb-line-strong)",name:e.xLabel??"x",value:C(c.x)}]:[],{colour:"var(--hb-accent)",name:Ct(e.series,0),value:C(c.y,s)},...c.size!==null?[{colour:"var(--hb-accent)",name:e.series[1]?Ct(e.series,1):"Size",value:C(c.size,e.series[1]?.unit)}]:[]]}:null}}}),n=t.m,a=e.series[0]?.unit??e.unit,r=n.dots.map((i,l)=>l).sort((i,l)=>n.dots[l].r-n.dots[i].r||i-l),o=e.yLabel??e.series[0]?.name;return(0,gn.jsx)(Rt,{spec:e,fallback:"Bubble",frame:t,height:n.H,label:`${e.title??"Bubble"}: ${n.dots.length} points${e.series[1]?`, bubble size is ${Ct(e.series,1)}`:""}`,note:e.series[1]?(0,gn.jsxs)("div",{className:"hb-chart-axis-note",children:["Bubble size = ",Ct(e.series,1)]}):void 0,children:(0,gn.jsxs)("g",{"aria-hidden":"true",children:[n.yTicks.map(i=>(0,gn.jsxs)("g",{children:[(0,gn.jsx)("line",{x1:n.left,x2:n.right,y1:i.y,y2:i.y,className:"hb-chart-rule"}),(0,gn.jsx)("text",{x:n.left-Fe,y:i.y+4,textAnchor:"end",className:"hb-chart-tick",children:i.text})]},i.v)),(0,gn.jsx)("line",{x1:n.left,x2:n.right,y1:n.base,y2:n.base,className:"hb-chart-rule-strong"}),n.xTicks.map((i,l)=>(0,gn.jsx)("text",{x:i.x,y:n.base+17,textAnchor:"middle",className:"hb-chart-axis",children:i.text},l)),o&&(0,gn.jsx)("text",{x:n.left,y:n.top-8,className:"hb-chart-axis",children:o}),e.xLabel&&(0,gn.jsx)("text",{x:n.right,y:n.H-2,textAnchor:"end",className:"hb-chart-axis",children:e.xLabel}),r.map(i=>{let l=n.dots[i];return(0,gn.jsx)("circle",{className:"hb-bubble-dot",cx:l.cx,cy:l.cy,r:l.r,fill:"var(--hb-accent)",fillOpacity:.35,stroke:"var(--hb-accent)",strokeWidth:2,opacity:zn(t.hover,i),children:(0,gn.jsx)("title",{children:`${l.name??`Point ${l.i+1}`}: ${C(l.y,a)}${l.size!==null?` \xB7 size ${C(l.size)}`:""}`})},l.i)}),n.dots.map(i=>{if(!i.showName||!i.name)return null;let l=i.cx+i.r+4+Wt(i.name)<=n.W;return(0,gn.jsx)("text",{className:"hb-bubble-name hb-chart-axis hb-chart-halo",x:l?i.cx+i.r+4:i.cx-i.r-4,y:i.cy+4,textAnchor:l?"start":"end",children:i.name},i.i)})]})})}var Xt=S(N(),1);function P2({spec:e}){let t=Mt(e,r=>{let o=j2(e,r),i=e.series[0]?.unit??e.unit,l=(o.right-o.left)/Math.max(o.groups.length,1);return{...o,n:o.groups.length,locate:(s,u)=>u<o.top-8||u>o.H||s<o.left||s>o.right?null:Math.min(o.groups.length-1,Math.max(0,Math.floor((s-o.left)/l))),tip:s=>{let u=o.groups[s];return u?{x:u.x,y:o.yAt(u.max),title:u.label,note:`${u.n} value${u.n===1?"":"s"}`,rows:[{colour:"var(--hb-line-strong)",name:"Max",value:C(u.max,i)},{colour:"var(--hb-accent)",name:"Upper quartile",value:C(u.q3,i)},{colour:"var(--hb-accent)",name:"Median",value:C(u.med,i)},{colour:"var(--hb-accent)",name:"Lower quartile",value:C(u.q1,i)},{colour:"var(--hb-line-strong)",name:"Min",value:C(u.min,i)}]}:null}}}),n=t.m;if(!n.groups.length)return null;let a=n.groups.map(r=>r.med).sort((r,o)=>r-o);return(0,Xt.jsx)(Rt,{spec:e,fallback:"Box plot",frame:t,height:n.H,label:`${e.title??"Box plot"} across ${n.groups.length} group${n.groups.length===1?"":"s"}: ${n.groups.map(r=>`${r.label} median ${C(r.med,e.unit)}`).join(", ")}`,note:n.groups.length>1?(0,Xt.jsxs)("div",{className:"hb-chart-axis-note",children:["middle line = median \xB7 box = middle half \xB7 whiskers = lowest and highest (median of medians ",C((a[Math.floor((a.length-1)/2)]+a[Math.ceil((a.length-1)/2)])/2,e.unit),")"]}):(0,Xt.jsx)("div",{className:"hb-chart-axis-note",children:"middle line = median \xB7 box = middle half \xB7 whiskers = lowest and highest"}),children:(0,Xt.jsxs)("g",{"aria-hidden":"true",children:[n.ticks.map(r=>(0,Xt.jsxs)("g",{children:[(0,Xt.jsx)("line",{x1:n.left,x2:n.right,y1:n.yAt(r),y2:n.yAt(r),className:"hb-chart-rule"}),(0,Xt.jsx)("text",{x:n.left-Fe,y:n.yAt(r)+4,textAnchor:"end",className:"hb-chart-tick",children:C(r,e.unit)})]},r)),n.groups.map((r,o)=>(0,Xt.jsxs)("g",{opacity:zn(t.hover,o),children:[(0,Xt.jsx)("line",{className:"hb-box-whisker",x1:r.x,x2:r.x,y1:n.yAt(r.min),y2:n.yAt(r.max),stroke:"var(--hb-ink-2)",strokeWidth:1.5}),(0,Xt.jsx)("line",{x1:r.x-r.w*.25,x2:r.x+r.w*.25,y1:n.yAt(r.max),y2:n.yAt(r.max),stroke:"var(--hb-ink-2)",strokeWidth:1.5}),(0,Xt.jsx)("line",{x1:r.x-r.w*.25,x2:r.x+r.w*.25,y1:n.yAt(r.min),y2:n.yAt(r.min),stroke:"var(--hb-ink-2)",strokeWidth:1.5}),(0,Xt.jsx)("rect",{className:"hb-box-box",x:r.x-r.w/2,y:n.yAt(r.q3),width:r.w,height:Math.max(2,n.yAt(r.q1)-n.yAt(r.q3)),rx:3,fill:"var(--hb-accent-soft)",stroke:"var(--hb-accent)",strokeWidth:2}),(0,Xt.jsx)("line",{className:"hb-box-median",x1:r.x-r.w/2,x2:r.x+r.w/2,y1:n.yAt(r.med),y2:n.yAt(r.med),stroke:"var(--hb-accent)",strokeWidth:3,strokeLinecap:"round"}),(0,Xt.jsx)("text",{className:"hb-chart-value hb-chart-halo",x:r.x+r.w/2+5,y:n.yAt(r.med)+4,children:C(r.med,e.unit)}),(0,Xt.jsx)("text",{className:"hb-chart-axis",x:r.x,y:n.base+19,textAnchor:"middle",children:r.label})]},o))]})})}var xn=S(N(),1);function W2({spec:e}){let t=Mt(e,a=>{let r=G2(e,a);return{...r,n:r.tiles.length,locate:(o,i)=>{let l=r.tiles.findIndex(s=>o>=s.x-1&&o<=s.x+s.w+1&&i>=s.y-1&&i<=s.y+s.h+1);return l<0?null:l},tip:o=>{let i=r.tiles[o];return i?{x:i.x+i.w/2,y:i.y+6,title:i.label,rows:[...r.heat&&i.changeText?[{colour:i.change!==null&&i.change<0?"var(--hb-bad)":"var(--hb-good)",name:"Change",value:i.changeText}]:[],...i.weightText?[{colour:"var(--hb-accent)",name:e.series[0]?.name??"Size",value:i.weightText}]:[],{colour:"var(--hb-line-strong)",name:"Share",value:`${Math.round(i.share*1e3)/10}%`}],note:i.showLabel?void 0:"Too small to label on the map"}:null}}}),n=t.m;return n.tiles.length?(0,xn.jsx)(Rt,{spec:e,fallback:n.heat?"Heatmap":"Treemap",frame:t,height:n.H,label:`${e.title??(n.heat?"Heatmap":"Treemap")}: ${n.tiles.length} parts${n.heat?", coloured by change":""}`,legend:n.heat?(0,xn.jsxs)("div",{className:"hb-legend",children:[(0,xn.jsxs)("span",{className:"hb-legend-item",children:[(0,xn.jsx)("i",{className:"hb-legend-dot",style:{background:"var(--hb-good)"}}),"Up"]}),(0,xn.jsxs)("span",{className:"hb-legend-item",children:[(0,xn.jsx)("i",{className:"hb-legend-dot",style:{background:"var(--hb-bad)"}}),"Down"]})]}):void 0,note:n.heat?(0,xn.jsxs)("div",{className:"hb-chart-axis-note",children:[e.sizeBy==="move"?"Tile size = size of the move":"Tile size = weight"," \xB7 deeper colour = bigger move"]}):void 0,children:(0,xn.jsx)("g",{children:n.tiles.map((a,r)=>(0,xn.jsxs)("g",{opacity:zn(t.hover,r),children:[(0,xn.jsx)("rect",{className:"hb-treemap-tile",x:a.x,y:a.y,width:a.w,height:a.h,rx:3,fill:a.fill,stroke:t.hover===r?"var(--hb-ink)":"none",strokeWidth:2,children:(0,xn.jsx)("title",{children:a.tip})}),a.showLabel&&(0,xn.jsx)("text",{className:"hb-treemap-label",x:a.x+7,y:a.y+17,children:a.text}),a.showSecond&&(0,xn.jsx)("text",{className:"hb-treemap-value",x:a.x+7,y:a.y+33,children:a.second})]},a.i))})}):null}var Lo=S(j(),1);var Re=S(N(),1),yu=168,_o=yu/2,zo=80,J2=52;function vu(e,t){let n=e*2*Math.PI;return[+(_o+t*Math.sin(n)).toFixed(2),+(_o-t*Math.cos(n)).toFixed(2)]}function qE(e,t,n){let a=Math.min(t,e+.9999),r=a-e>.5?1:0,[o,i]=vu(e,zo),[l,s]=vu(a,zo);if(n===0)return`M${_o},${_o} L${o},${i} A${zo},${zo} 0 ${r} 1 ${l},${s} Z`;let[u,c]=vu(a,n),[p,d]=vu(e,n);return`M${o},${i} A${zo},${zo} 0 ${r} 1 ${l},${s} L${u},${c} A${n},${n} 0 ${r} 0 ${p},${d} Z`}function VE(e){return e.length<=15?e:`${e.slice(0,14)}\u2026`}function Nm(e,t){return e==="Other"?"var(--hb-muted)":oe(t)}function eS({spec:e}){let[t,n]=(0,Lo.useState)(null),[a,r]=(0,Lo.useState)(null),[o,i]=(0,Lo.useState)(null),l=(0,Lo.useContext)(Et),s=(0,Lo.useRef)(null),u=e.height??yu,c=u/yu,p=e.series[0].data,d=p.reduce(($,A)=>$+A,0),h=e.series[0].unit??e.unit,f=e.type==="donut",x=f?J2:0,v=[],g=0;for(let $ of p)v.push({start:g,end:g+$/d}),g+=$/d;let m=h==="%",b=p.indexOf(Math.max(...p)),y=e.center&&(e.center.value||e.center.label)?{value:e.center.value,label:e.center.label}:m?{value:Ud(p[b]/d),label:String(e.x[b])}:{value:C(d,h),label:"Total"};function w($){let A=String(e.x[$]);return[{colour:Nm(A,$),name:Ct(e.series,0),value:C(p[$],h,{full:!0})}]}function k($){n($);let A=s.current,Y=A?.parentElement;if($===null||!A||!Y)return r(null);let[xe,je]=vu((v[$].start+v[$].end)/2,f?(zo+J2)/2:zo*.6),I=A.getBoundingClientRect(),F=Y.getBoundingClientRect();r({x:I.left-F.left+xe*c,y:I.top-F.top+je*c,title:String(e.x[$]),rows:w($),note:m?void 0:lm(p,p[$]),key:String(e.x[$])})}function T($){k($),!l&&i({at:$,detail:{datum:String(e.x[$]),x:String(e.x[$]),chartTitle:e.title,kind:da[e.type],rows:w($),note:m?void 0:lm(p,p[$]),source:e.source}})}let B=()=>{i(null),s.current?.focus()},O=$=>{($!==null||!o)&&k($)},E=$=>t!==null?t===$?1:.5:e.highlight!==void 0?e.highlight===$?1:.55:1,H=$=>A=>A.pointerType==="mouse"&&O($);return(0,Re.jsxs)(Re.Fragment,{children:[(0,Re.jsxs)("figure",{className:"hb-card hb-chart hb-pie",children:[(0,Re.jsx)("figcaption",{className:"hb-chart-title",children:e.title??e.series[0].name??"Chart"}),!f&&(0,Re.jsxs)("div",{className:"hb-chart-figure",children:[(0,Re.jsx)("span",{className:"hb-chart-big",children:y.value}),(0,Re.jsx)("span",{className:"hb-chart-at",children:y.label})]}),(0,Re.jsxs)("div",{className:"hb-pie-body",children:[(0,Re.jsxs)("svg",{ref:s,width:u,height:u,viewBox:`0 0 ${yu} ${yu}`,className:"hb-pie-svg",role:"img","aria-label":Hl(e),...ca(p.length,t,O,!1,()=>t!==null&&T(t)),children:[v.map(($,A)=>(0,Re.jsx)("path",{d:qE($.start,$.end,x),fill:Nm(String(e.x[A]),A),opacity:E(A),className:"hb-slice",onClick:()=>T(A),onPointerEnter:H(A),onPointerLeave:H(null)},A)),f&&(0,Re.jsxs)("g",{textAnchor:"middle",pointerEvents:"none",children:[(0,Re.jsx)("text",{x:_o,y:_o-2,className:"hb-pie-total",children:y.value}),(0,Re.jsx)("text",{x:_o,y:_o+15,className:"hb-chart-axis",children:VE(y.label)})]})]}),(0,Re.jsx)("table",{className:"hb-pie-legend",children:(0,Re.jsx)("tbody",{children:p.map(($,A)=>(0,Re.jsxs)("tr",{onClick:()=>T(A),onPointerEnter:H(A),onPointerLeave:H(null),style:{opacity:E(A)},children:[(0,Re.jsx)("td",{className:"hb-pie-swatch",children:(0,Re.jsx)("i",{style:{background:Nm(String(e.x[A]),A)}})}),(0,Re.jsx)("td",{className:"hb-pie-name",children:e.x[A]}),!m&&(0,Re.jsx)("td",{className:"hb-pie-value",children:C($,h)}),(0,Re.jsx)("td",{className:"hb-pie-share",children:Ud($/d)})]},A))})}),(0,Re.jsx)(ha,{tip:a})]}),e.caveat&&(0,Re.jsx)("div",{className:"hb-chart-caveat",children:e.caveat}),e.source&&(0,Re.jsx)("div",{className:"hb-chart-source",children:e.source})]}),o&&(0,Re.jsx)(pa,{detail:o.detail,onClose:B})]})}var Zn=S(j(),1);var Qe=S(N(),1),KE=28;function nS({spec:e}){let t=(0,Zn.useRef)(null),n=(0,Zn.useRef)(null),a=Jt(t),[r,o]=(0,Zn.useState)(null),[i,l]=(0,Zn.useState)(null),s=(0,Zn.useContext)(Et),u=(0,Zn.useRef)(null),c=(0,Zn.useMemo)(()=>jd(e,null),[e]),p=(0,Zn.useMemo)(()=>p2(e,a,c),[e,a,c]),d=(0,Zn.useMemo)(()=>r===null||!p.dots[r]?null:{...gm(e,r,p),key:tS(p.dots[r])},[e,r,p]);function h(b){let y=f(b);y!==void 0&&o(y)}function f(b){let y=n.current?.getBoundingClientRect();if(!y||!y.width)return;let w=(b.clientX-y.left)/y.width*p.W,k=(b.clientY-y.top)/y.height*p.H,T=-1,B=KE;return p.dots.forEach((O,E)=>{let H=Math.hypot(O.cx-w,O.cy-k);H<=B&&([T,B]=[E,H])}),T<0?null:T}function x(b){let y=gm(e,b,p);return{datum:y.title,x:tS(p.dots[b]),chartTitle:e.title,kind:da.scatter,rows:y.rows,note:`Point ${b+1} of ${p.dots.length}`,source:e.source}}let v=b=>b!==null&&!s&&l({at:b,detail:x(b)}),g=()=>{l(null),n.current?.focus()},m=b=>{(b!==null||!i)&&o(b)};return(0,Qe.jsxs)(Qe.Fragment,{children:[(0,Qe.jsxs)("figure",{className:"hb-card hb-chart",children:[(0,Qe.jsx)("figcaption",{className:"hb-chart-head",children:(0,Qe.jsx)("span",{className:"hb-chart-title",children:e.title??e.series[0]?.name??"Scatter"})}),(0,Qe.jsxs)("div",{ref:t,className:"hb-chart-plot",children:[(0,Qe.jsxs)("svg",{ref:n,width:"100%",height:p.H,viewBox:`0 0 ${p.W} ${p.H}`,className:"hb-chart-svg",role:"img","aria-label":QE(e,p),...ca(p.dots.length,r,m,!1,()=>v(r)),onPointerDown:b=>{u.current={x:b.clientX,y:b.clientY},h(b)},onPointerMove:b=>(b.buttons||b.pointerType==="mouse")&&h(b),onPointerLeave:()=>m(null),onClick:b=>{let y=u.current;if(y&&Math.abs(b.clientX-y.x)+Math.abs(b.clientY-y.y)<8){let w=f(b)??null;w!==null&&(o(w),v(w))}},children:[(0,Qe.jsx)(FE,{spec:e,layout:p}),p.dots.map((b,y)=>(0,Qe.jsx)("circle",{cx:b.cx,cy:b.cy,r:"4",fill:oe(b.series),opacity:r===null||r===y?1:.55,className:"hb-chart-dot",children:(0,Qe.jsx)("title",{children:ZE(e,b)})},`${b.series}-${y}`))]}),(0,Qe.jsx)(ha,{tip:d})]}),e.series.length>1&&(0,Qe.jsx)(wi,{series:e.series}),e.source&&(0,Qe.jsx)("div",{className:"hb-chart-source",children:e.source})]}),i&&(0,Qe.jsx)(pa,{detail:i.detail,onClose:g})]})}function FE({spec:e,layout:t}){return(0,Qe.jsxs)("g",{"aria-hidden":"true",children:[t.yTicks.map(n=>(0,Qe.jsxs)("g",{children:[(0,Qe.jsx)("line",{x1:t.left,x2:t.right,y1:t.yAt(n),y2:t.yAt(n),className:"hb-chart-rule"}),(0,Qe.jsx)("text",{x:t.left-Fe,y:t.yAt(n)+4,textAnchor:"end",className:"hb-chart-tick",children:C(n,e.unit)})]},n)),(0,Qe.jsx)("line",{x1:t.left,x2:t.right,y1:t.base,y2:t.base,className:"hb-chart-rule"}),t.xTicks.map(n=>(0,Qe.jsx)("text",{x:t.xAt(n),y:t.H-8,textAnchor:"middle",className:"hb-chart-axis",children:C(n)},n))]})}function tS(e){return e.series===0?e.point.label:void 0}function ZE(e,t){let n=uu(e.title),a=`${n.x??"x"} ${C(t.x)}, ${n.y??"y"} ${C(t.y)}`;return t.point.label?`${a}, ${t.point.label}`:a}function QE(e,t){let n=e.title??"Scatter",a=t.dots;if(!a.length)return`${n}: no points with two numbers`;let r=uu(e.title),o=l=>{let s=Math.min(...l),u=Math.max(...l);return s===u?C(s):`${C(s)} to ${C(u)}`},i=`${a.length} point${a.length===1?"":"s"}`;return`${n}: ${r.x??"x"} ${o(a.map(l=>l.x))}, ${r.y??"y"} ${o(a.map(l=>l.y))}, ${i}`}var Da=S(j(),1);var Ce=S(N(),1);function aS({spec:e}){let t=(0,Da.useRef)(null),n=(0,Da.useRef)(null),a=Jt(t),[r,o]=(0,Da.useState)(null),[i,l]=(0,Da.useState)(null),s=(0,Da.useContext)(Et),u=(0,Da.useRef)(null),c=(0,Da.useMemo)(()=>h2(e,a),[e,a]),p=r===null||!c.bars[r]?null:{...xm(e,r,c),key:String(e.x[r])},d=e.series[0]?.unit??e.unit,h=c.bars.length-1,f=r??(c.bars[h]?h:null),x=f===null?null:c.bars[f];function v(k){let T=g(k);T!==void 0&&o(T)}function g(k){let T=n.current?.getBoundingClientRect();if(!T||!T.width)return;let B=(k.clientX-T.left)/T.width*c.W,O=-1,E=c.slot/2;return c.bars.forEach((H,$)=>{if(H===null)return;let A=Math.abs(c.xAt($)-B);A<=E&&([O,E]=[$,A])}),O<0?null:O}function m(k){let T=xm(e,k,c),B=c.bars[k]?.total?"Total":da.waterfall;return{datum:T.title,x:String(e.x[k]),chartTitle:e.title,kind:B,rows:T.rows,note:T.note,source:e.source}}let b=k=>{k===null||s||!c.bars[k]||l({at:k,detail:m(k)})},y=()=>{l(null),n.current?.focus()},w=k=>{(k!==null||!i)&&o(k)};return(0,Ce.jsxs)(Ce.Fragment,{children:[(0,Ce.jsxs)("figure",{className:"hb-card hb-chart",children:[(0,Ce.jsx)("figcaption",{className:"hb-chart-head",children:(0,Ce.jsx)("span",{className:"hb-chart-title",children:e.title??e.series[0]?.name??"Waterfall"})}),e.figure!==!1&&x!==null&&(0,Ce.jsxs)("div",{className:"hb-chart-figure",children:[(0,Ce.jsx)("span",{className:"hb-chart-big",children:C(x.to,d)}),(0,Ce.jsx)("span",{className:"hb-chart-at",children:e.x[f]})]}),(0,Ce.jsxs)("div",{ref:t,className:"hb-chart-plot",children:[(0,Ce.jsxs)("svg",{ref:n,width:"100%",height:c.H,viewBox:`0 0 ${c.W} ${c.H}`,className:"hb-chart-svg",role:"img","aria-label":eM(e,c),...ca(c.bars.length,r,w,!1,()=>b(r)),onPointerDown:k=>{u.current={x:k.clientX,y:k.clientY},v(k)},onPointerMove:k=>(k.buttons||k.pointerType==="mouse")&&v(k),onPointerLeave:()=>w(null),onClick:k=>{let T=u.current;if(T&&Math.abs(k.clientX-T.x)+Math.abs(k.clientY-T.y)<8){let B=g(k)??null;B!==null&&(o(B),b(B))}},children:[(0,Ce.jsx)(WE,{spec:e,layout:c}),(0,Ce.jsx)("g",{"aria-hidden":"true",children:c.bars.map((k,T)=>{let B=T?c.bars[T-1]:null;if(!k||!B)return null;let O=c.yAt(B.to);return(0,Ce.jsx)("line",{x1:c.xAt(T-1)+c.bar/2,x2:c.xAt(T)-c.bar/2,y1:O,y2:O,className:"hb-waterfall-link"},T)})}),c.bars.map((k,T)=>k===null?null:(0,Ce.jsx)("path",{d:pu(c.xAt(T)-c.bar/2,c.bar,c.yAt(k.from),c.yAt(k.to)),fill:PE(k),opacity:r===null||r===T?1:.55,className:"hb-chart-bar",children:(0,Ce.jsx)("title",{children:JE(k,String(e.x[T]),d)})},T)),c.valueLabels&&c.bars.map((k,T)=>k===null?null:(0,Ce.jsx)("text",{x:c.xAt(T),y:k.to>=k.from?c.yAt(k.to)-6:c.yAt(k.to)+14,textAnchor:"middle",className:"hb-chart-value",children:Zd(k,d)},T)),(0,Ce.jsx)("g",{"aria-hidden":"true",children:c.labels.map((k,T)=>(0,Ce.jsx)("text",{x:c.xAt(T),y:c.H-7,textAnchor:"middle",className:"hb-chart-axis",children:k},T))})]}),(0,Ce.jsx)(ha,{tip:p})]}),e.source&&(0,Ce.jsx)("div",{className:"hb-chart-source",children:e.source})]}),i&&(0,Ce.jsx)(pa,{detail:i.detail,onClose:y})]})}function PE(e){return e.total?oe(0):e.to>=e.from?"var(--hb-good)":"var(--hb-warn)"}function WE({spec:e,layout:t}){return(0,Ce.jsxs)("g",{"aria-hidden":"true",children:[t.ticks.map(n=>(0,Ce.jsxs)("g",{children:[(0,Ce.jsx)("line",{x1:t.left,x2:t.right,y1:t.yAt(n),y2:t.yAt(n),className:"hb-chart-rule"}),(0,Ce.jsx)("text",{x:t.left-Fe,y:t.yAt(n)+4,textAnchor:"end",className:"hb-chart-tick",children:C(n,e.unit)})]},n)),(0,Ce.jsx)("line",{x1:t.left,x2:t.right,y1:t.yAt(0),y2:t.yAt(0),className:"hb-chart-rule-strong"})]})}function JE(e,t,n){if(e.total)return`${t}, total ${C(e.to,n)}`;let a=e.to-e.from;return`${t}, ${a<0?"minus":"plus"} ${C(Math.abs(a),n)}, balance ${C(e.to,n)}`}function eM(e,t){let n=t.bars.filter(o=>o!==null),a=e.title??"Waterfall";if(!n.length)return`${a}: no point with a value`;let r=e.series[0]?.unit??e.unit;return`${a}: ${n.length} of ${e.x.length} bars, balance ${C(n[n.length-1].to,r)}`}var X=S(N(),1),tM=60;function Yl({spec:e,pointInfo:t}){return(0,X.jsx)(fu.Provider,{value:t,children:(0,X.jsx)(nM,{spec:e})})}function nM({spec:e}){return e.type==="gauge"?(0,X.jsx)(X2,{spec:e}):e.type==="bullet"?(0,X.jsx)(q2,{spec:e}):e.type==="funnel"?(0,X.jsx)(V2,{spec:e}):e.type==="pareto"?(0,X.jsx)(K2,{spec:e}):e.type==="radar"?(0,X.jsx)(F2,{spec:e}):e.type==="control"?(0,X.jsx)(Z2,{spec:e}):e.type==="bubble"?(0,X.jsx)(Q2,{spec:e}):e.type==="box"?(0,X.jsx)(P2,{spec:e}):e.type==="treemap"?(0,X.jsx)(W2,{spec:e}):e.type==="pie"||e.type==="donut"?(0,X.jsx)(eS,{spec:e}):e.type==="scatter"?(0,X.jsx)(nS,{spec:e}):e.type==="waterfall"?(0,X.jsx)(aS,{spec:e}):fi(e)==="hbar"?(0,X.jsx)(_2,{spec:e}):(0,X.jsx)(aM,{spec:e})}function aM({spec:e}){let t=(0,tn.useRef)(null),n=(0,tn.useRef)(null),a=Jt(t),[r,o]=(0,tn.useState)(null),[i,l]=(0,tn.useState)(null),s=(0,tn.useRef)(null),u=(0,tn.useContext)(Et),c=(0,tn.useId)().replace(/[^a-zA-Z0-9]/g,""),p=e.x.length,d=e.type==="stacked"||e.type==="area",h=(0,tn.useMemo)(()=>d?Vk(e.series,p):null,[e,p,d]),f=(0,tn.useMemo)(()=>jd(e,h),[e,h]),x=(0,tn.useMemo)(()=>c2(e,a,f),[e,a,f]),v=(0,tn.useMemo)(()=>r===null?null:{...mm(e,r,x),key:String(e.x[r])},[e,r,x]);function g(O){let E=m(O);E!==null&&o(E)}function m(O){let E=n.current?.getBoundingClientRect();if(!E||!E.width)return null;let H=(O.clientX-E.left)/E.width*x.W,$=0;for(let A=1;A<p;A++)Math.abs(x.xAt(A)-H)<Math.abs(x.xAt($)-H)&&($=A);return $}function b(O){let E=mm(e,O,x);return{datum:E.title,x:String(e.x[O]),chartTitle:e.title,kind:da[e.type],rows:E.rows,note:E.note,source:e.source}}let y=O=>O!==null&&!u&&l({at:O,detail:b(O)}),w=()=>{l(null),n.current?.focus()},k=O=>{(O!==null||!i)&&o(O)},T=e.type==="combo"||e.type==="bar"&&e.series.length>1||e.type==="line"&&e.series.length>1,B=e.type==="line"&&p>=tM;return(0,X.jsxs)(X.Fragment,{children:[(0,X.jsxs)("figure",{className:`hb-card hb-chart${B?" hb-chart-wide":""}`,children:[(0,X.jsx)(oM,{spec:e,hover:r}),(0,X.jsxs)("div",{ref:t,className:"hb-chart-plot",children:[(0,X.jsxs)("svg",{ref:n,width:"100%",height:x.H,viewBox:`0 0 ${x.W} ${x.H}`,className:"hb-chart-svg",role:"img","aria-label":Hl(e),...ca(p,r,k,!1,()=>y(r)),onPointerDown:O=>{s.current={x:O.clientX,y:O.clientY},g(O)},onPointerMove:O=>(O.buttons||O.pointerType==="mouse")&&g(O),onPointerLeave:()=>k(null),onClick:O=>{let E=s.current;if(E&&Math.abs(O.clientX-E.x)+Math.abs(O.clientY-E.y)<8){let H=m(O);H!==null&&(o(H),y(H))}},children:[(0,X.jsx)(iM,{spec:e,layout:x}),(0,X.jsx)(lM,{spec:e,layout:x}),e.type==="range"&&x.ticks.length>0&&(0,X.jsx)(km,{spec:e,layout:x}),e.type==="line"&&(0,X.jsx)(T2,{spec:e,layout:x,gid:c,hover:r}),e.type==="bar"&&(0,X.jsx)(A2,{spec:e,layout:x,hover:r}),e.type==="stacked"&&h&&(0,X.jsx)(C2,{bands:h,layout:x,hover:r}),e.type==="area"&&h&&(0,X.jsx)(B2,{bands:h,layout:x}),e.type==="combo"&&(0,X.jsx)(E2,{spec:e,layout:x,hover:r}),e.type==="histogram"&&(0,X.jsx)(M2,{spec:e,layout:x,hover:r}),e.type==="range"&&(0,X.jsx)(R2,{spec:e,layout:x,hover:r}),(e.type==="area"||e.type==="combo")&&r!==null&&(0,X.jsx)(Sm,{layout:x,at:r})]}),(0,X.jsx)(ha,{tip:v})]}),T&&(0,X.jsx)(wi,{series:e.series}),d&&e.series.length>1&&(0,X.jsx)(wi,{series:e.series,at:r??rS(e),unit:e.unit}),e.caveat&&(0,X.jsx)("div",{className:"hb-chart-caveat",children:e.caveat}),e.source&&(0,X.jsx)("div",{className:"hb-chart-source",children:e.source})]}),i&&(0,X.jsx)(pa,{detail:i.detail,onClose:w})]})}function rS(e){let{last:t}=gi(e.series[0].data);return t<0?e.x.length-1:t}function rM(e){return e.type!=="histogram"?rS(e):Math.max(sm(e.series[0].data).tallest,0)}function oM({spec:e,hover:t}){let n=e.type==="stacked"||e.type==="area",a=e.type==="line"?rm(e.series[0].data):null,r=t??rM(e),o=e.series[0],i=n?e.unit:o.unit??e.unit,l=e.type==="histogram",s=e.type==="range"?o.span?.[r]??null:null,u=l?sm(o.data):null,c=l?o.data[r]??null:s?s.now??du(s.low,s.high,i):n?Kk(e.series,r):o.data[r]??null,p=n?[]:e.series.slice(1),d=e.figure!==!1,h=[t!==null||l||s?String(e.x[r]):"",u?`${u.total} counted`:"",s&&s.now!==null&&s.low!==null&&s.high!==null?du(s.low,s.high,i):""].filter(Boolean).join(" \xB7 ");return(0,X.jsxs)(X.Fragment,{children:[(0,X.jsxs)("figcaption",{className:"hb-chart-head",children:[(0,X.jsx)("span",{className:"hb-chart-title",children:e.title??e.series[0].name??"Chart"}),a!==null&&d&&(0,X.jsxs)("span",{className:`hb-chip ${a>=0?"hb-chip-good":"hb-chip-warn"}`,children:[a>=0?"\u25B2":"\u25BC"," ",Math.abs(a).toFixed(1),"%"]})]}),d&&(0,X.jsxs)("div",{className:"hb-chart-figure",children:[(0,X.jsx)("span",{className:"hb-chart-big",children:c===null?"\u2013":typeof c=="string"?c:C(c,i)}),(0,X.jsxs)("span",{className:"hb-chart-at",children:[h,p.map((f,x)=>{let v=f.data[r]??null;return v===null?null:(0,X.jsxs)("span",{className:"hb-chart-other",children:[f.name?`${f.name} `:"",C(v,f.unit??e.unit)]},x)})]})]})]})}function iM({spec:e,layout:t}){let n=e.x.length-1,a=r=>t.slotted?"middle":r===0&&n>0?"start":r===n&&n>0?"end":"middle";return(0,X.jsx)("g",{children:t.xLabels.map(r=>(0,X.jsx)("text",{x:t.xAt(r),y:t.base+19,textAnchor:a(r),className:"hb-chart-axis",children:String(e.x[r])},r))})}function lM({spec:e,layout:t}){return(0,X.jsxs)("g",{children:[e.yLabel&&(0,X.jsx)("text",{x:t.left,y:t.top-6,className:"hb-chart-axis",children:e.yLabel}),e.xLabel&&(0,X.jsx)("text",{x:t.left,y:t.H-2,className:"hb-chart-axis",children:e.xLabel})]})}var tt=S(N(),1);function oS({title:e,inputs:t,outputs:n,chart:a}){let[r,o]=ua({door:"identity",initial:()=>Object.fromEntries(t.map(u=>[u.id,u.value])),revive:u=>{if(!u||typeof u!="object"||Array.isArray(u))return null;let c=new Set(t.map(d=>d.id)),p={};for(let[d,h]of Object.entries(u))c.has(d)&&typeof h=="number"&&isFinite(h)&&(p[d]=h);return p},stored:u=>u}),i=(0,Am.useMemo)(()=>new Map(t.map(u=>[u.id,r[u.id]??u.value])),[t,r]),l=(u,c)=>o({...r,[u]:c}),s=(0,Am.useMemo)(()=>a?r2(a,i):null,[a,i]);return(0,tt.jsxs)("div",{className:"hb-card hb-calc",children:[e&&(0,tt.jsx)("div",{className:"hb-card-title",children:(0,tt.jsx)(Z,{text:e})}),t.map(u=>(0,tt.jsx)(Cm,{input:u,value:i.get(u.id)??u.value,onMove:c=>l(u.id,c)},u.id)),n.length>0&&(0,tt.jsx)("div",{className:"hb-calc-results",children:n.map((u,c)=>(0,tt.jsx)(sM,{output:u,values:i},c))}),s&&(0,tt.jsx)(Yl,{spec:s})]})}function Cm({input:e,value:t,onMove:n}){return(0,tt.jsxs)("label",{className:"hb-calc-slider",children:[(0,tt.jsxs)("span",{className:"hb-calc-head",children:[(0,tt.jsx)("span",{className:"hb-calc-label",children:(0,tt.jsx)(Z,{text:e.label})}),(0,tt.jsx)("span",{className:"hb-calc-value",children:La(t,e.unit)})]}),(0,tt.jsx)("input",{type:"range",className:"hb-range",min:e.min,max:e.max,step:e.step,value:t,onChange:a=>n(Number(a.target.value))}),(0,tt.jsxs)("span",{className:"hb-calc-ends",children:[(0,tt.jsx)("span",{children:La(e.min,e.unit)}),(0,tt.jsx)("span",{children:La(e.max,e.unit)})]})]})}function sM({output:e,values:t}){let n=bi(e.formula,t);return(0,tt.jsxs)("div",{className:"hb-calc-result",children:[(0,tt.jsx)("div",{className:"hb-calc-result-label",children:(0,tt.jsx)(Z,{text:e.label})}),(0,tt.jsx)("div",{className:"hb-calc-result-value","aria-live":"polite",children:n===null?"\u2013":La(n,e.unit)})]})}var uM=6,cM=6,dM=/^[A-Za-z_][A-Za-z0-9_]{0,23}$/;function iS(e,t){let n=[];if((te([e.inputs,e.sliders])??[]).forEach((c,p)=>{let d=t.at("inputs").at(p),h=Em(c,d);if(h){if(n.some(f=>f.id===h.id)){d.drop(`input id "${h.id}" is used twice`);return}n.push(h)}}),!n.length)return t.drop("calculator has no usable input");let r=U(n,uM,t,"inputs"),o=r.map(c=>c.id),i=[];(te([e.outputs,e.results])??[]).forEach((c,p)=>{let d=pM(c,o,t.at("outputs").at(p));d&&i.push(d)});let s=M([e.title],80),u=e.chart===void 0?void 0:a2(e.chart,o,t.at("chart"));return _({type:"calculator",title:s,inputs:r,outputs:U(i,cM,t,"outputs"),chart:u})}function Em(e,t){if(!e||typeof e!="object")return t.drop("input is not an object");let n=M([e.id,e.name,e.key],24);if(!n||!dM.test(n)||Ao(n))return t.drop(`input needs an id like "p" or "rate" (got ${JSON.stringify(n??null)})`);let a=M([e.label,e.title],40)??n,r=D(e.value)??D(e.default),o=D(e.min)??0,i=D(e.max)??hM(r);if(i<=o)return t.drop("input's max must be above its min");let l=fM(D(e.step))??Mm((i-o)/100),s=Math.min(i,Math.max(o,r??o));return _({id:n,label:a,min:o,max:i,step:l,value:s,unit:M([e.unit],12)})}function pM(e,t,n){if(!e||typeof e!="object")return n.drop("output is not an object");let a=M([e.label,e.title,e.name],40),r=M([e.formula,e.expr,e.value],300);if(!a||!r)return n.drop("output needs a label and a formula");try{let o=lr(sr(r)).filter(i=>!t.includes(i));o.length&&n.drop(`formula uses ${o.join(", ")}, which no input has; shows \u2013`)}catch(o){n.drop(`formula can't be read (${o.message}); shows \u2013`)}return _({label:a,formula:r,unit:M([e.unit],12)})}function hM(e){return e!==null&&e>0?e*2:100}function fM(e){return e!==null&&e>0?e:null}function Mm(e){let t=10**Math.floor(Math.log10(e)),n=e/t;return n<1.5?t:n<3.5?2*t:n<7.5?5*t:10*t}var Lm=S(j(),1);var Qn=S(j(),1),Gl=S(N(),1),lS=(0,Qn.createContext)(null);function Do({has:e,inline:t=!1,children:n}){let[a,r]=(0,Qn.useState)(null),o=(0,Qn.useCallback)((i,l)=>{r(s=>l!=null?{owner:i,peek:l}:s?.owner===i?null:s)},[]);return(0,Gl.jsxs)(lS.Provider,{value:t?null:o,children:[n,e&&!t&&(0,Gl.jsx)("div",{className:"hb-info-peeks",children:a&&(0,Gl.jsx)("div",{className:"hb-info-peek-at",children:a.peek},a.owner)})]})}function ga({peek:e}){let t=(0,Qn.useContext)(lS),n=(0,Qn.useId)();return(0,Qn.useLayoutEffect)(()=>{t?.(n,e)}),(0,Qn.useLayoutEffect)(()=>()=>t?.(n,null),[t,n]),e==null||t?null:(0,Gl.jsx)("div",{className:"hb-info-peek-at",children:e})}var ya=S(j(),1);var nt=S(j(),1),Rm=S(N(),1),bM=560,Si=(0,nt.createContext)(null),Bm=(0,nt.createContext)(0);function sS({boardRef:e,children:t}){let n=gM(e),a=n>=bM,[r,o]=(0,nt.useState)(null),i=(0,nt.useRef)(0),l=(0,nt.useCallback)(h=>{let f=++i.current;o(x=>x?.id===h.id?null:{...h,mode:a?"panel":"peek",opening:f})},[a]),s=(0,nt.useCallback)(()=>o(null),[]),u=(0,nt.useCallback)((h,f)=>{o(x=>x&&ep(x,h.id,h.anchor,f)&&!mM(x,h)?{...h,mode:x.mode,opening:x.opening}:x)},[]),c=(0,nt.useCallback)(h=>{o(f=>f&&f.id===h&&f.mode!=="peek"?{...f,mode:"peek"}:f)},[]);(0,nt.useLayoutEffect)(()=>{let h=a?"panel":"peek";o(f=>f&&f.mode!==h?{...f,mode:h}:f)},[a]);let[,p]=(0,nt.useReducer)(h=>h+1,0);(0,nt.useLayoutEffect)(()=>{o(h=>h&&!h.anchor.isConnected?null:h)});let d=(0,nt.useMemo)(()=>({wide:a,open:r,toggle:l,close:s,update:u,showPeek:c,recheck:p}),[a,r,l,s,u,c]);return(0,Rm.jsx)(Si.Provider,{value:d,children:(0,Rm.jsx)(Bm.Provider,{value:n,children:t})})}function ep(e,t,n,a){return e.anchor===n?!0:e.id===t&&!e.anchor.isConnected&&(a===void 0||a===e.anchor)}function mM(e,t){return e.id===t.id&&e.anchor===t.anchor&&e.title===t.title&&e.meta===t.meta&&(e.info===t.info||JSON.stringify(e.info)===JSON.stringify(t.info))}function gM(e){let[t,n]=(0,nt.useState)(0);return(0,nt.useLayoutEffect)(()=>{let a=e.current;if(!a)return;let r=()=>n(Math.round(a.getBoundingClientRect().width));if(r(),typeof ResizeObserver>"u")return;let o=new ResizeObserver(r);return o.observe(a),()=>o.disconnect()},[e]),t}var Ti=S(N(),1);function Om(e){return e==="Details"?e:`Details: ${e}`}function uS({title:e,expanded:t,onToggle:n,ref:a}){let r=i=>{i.stopPropagation(),n()},o=i=>{(i.key==="Enter"||i.key===" ")&&i.stopPropagation()};return(0,Ti.jsx)("button",{ref:a,type:"button",className:"hb-info-mark","aria-expanded":t,"aria-label":Om(e),onClick:r,onKeyDown:o,children:(0,Ti.jsxs)("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[(0,Ti.jsx)("circle",{cx:"12",cy:"12",r:"9"}),(0,Ti.jsx)("path",{d:"M12 11v5.5"}),(0,Ti.jsx)("circle",{cx:"12",cy:"7.6",r:"0.7",fill:"currentColor"})]})})}var xa=S(j(),1);var wu=S(j(),1);var $a=S(j(),1);var Ni=S(j(),1);var ke=S(N(),1),xM=4;function cS({block:e}){let t=Yt(),[n,a]=(0,Ni.useState)(new Set),[r,o]=(0,Ni.useState)(null);if(!t)return(0,ke.jsxs)("div",{className:"hb-text",role:"note",children:[e.title?`${e.title} \u2014 `:"","Photos hidden"]});let i=e.images.map((u,c)=>({photo:u,i:c})).filter(({photo:u})=>!n.has(u.url));if(!i.length)return null;let l=u=>a(c=>new Set(c).add(u)),s=i.length>=xM;return(0,ke.jsxs)("figure",{className:s?"hb-photos hb-photos-grid":"hb-photos",children:[e.title&&(0,ke.jsx)("figcaption",{className:"hb-chart-title",children:e.title}),(0,ke.jsx)(Do,{has:i.some(({photo:u})=>u.info?.length),inline:s,children:(0,ke.jsx)("div",{className:"hb-photo-strip",children:i.map(({photo:u,i:c})=>(0,ke.jsx)(yM,{photo:u,grid:s,id:`images.${c}`,onOpen:()=>o(u),onFail:()=>l(u.url)},u.url))})}),r&&(0,ke.jsx)(zm,{photo:r,onClose:()=>o(null)})]})}function yM({photo:e,grid:t,id:n,onOpen:a,onFail:r}){let o=Xe({info:e.info,title:e.infoTitle??e.caption??"Photo",id:n}),{externalResources:i}=(0,Ni.useContext)(J),l=i?(0,ke.jsx)("a",{className:"hb-photo-download",href:e.url,download:e.caption||"photo","aria-label":`Download ${e.caption??"photo"}`,onClick:p=>p.stopPropagation(),children:(0,ke.jsx)("span",{"aria-hidden":"true",children:"\u2193"})}):null,s=(0,ke.jsx)("img",{src:e.url,alt:e.caption??"",loading:"lazy",referrerPolicy:"no-referrer",onError:r}),u=(0,ke.jsxs)(ke.Fragment,{children:[e.caption&&(0,ke.jsx)("span",{className:"hb-photo-caption",children:e.caption}),e.source&&(0,ke.jsx)("span",{className:"hb-photo-source",children:e.source})]}),c=t?(0,ke.jsxs)("div",{className:o.has?"hb-photo hb-photo-info":"hb-photo",children:[(0,ke.jsx)("button",{type:"button",className:"hb-photo-open",onClick:a,"aria-label":e.caption??"Open photo",children:s}),(0,ke.jsxs)("div",{className:"hb-photo-text",children:[(0,ke.jsx)("button",{type:"button",className:"hb-photo-label",onClick:a,children:u}),l]}),o.mark]}):(0,ke.jsxs)("div",{className:o.has?"hb-photo hb-photo-info":"hb-photo",children:[(0,ke.jsxs)("button",{type:"button",className:"hb-photo-open",onClick:a,"aria-label":e.caption??"Open photo",children:[s,(e.caption||e.source)&&(0,ke.jsx)("span",{className:"hb-photo-text",children:u})]}),l,o.mark]});return o.has?(0,ke.jsxs)(ke.Fragment,{children:[c,(0,ke.jsx)(ga,{peek:o.peek})]}):c}function zm({photo:e,onClose:t}){return(0,Ni.useEffect)(()=>{let n=Ro(),a=r=>{r.key!=="Escape"||!cr(n)||(r.stopImmediatePropagation(),t())};return window.addEventListener("keydown",a),()=>{window.removeEventListener("keydown",a),Bo(n)}},[t]),(0,ke.jsxs)("div",{className:"hb-photo-overlay",role:"dialog","aria-label":e.caption??"Photo",onClick:t,children:[(0,ke.jsx)("img",{src:e.url,alt:e.caption??"",referrerPolicy:"no-referrer"}),(e.caption||e.source)&&(0,ke.jsxs)("div",{className:"hb-photo-overlay-text",children:[e.caption,e.source&&(0,ke.jsxs)("span",{children:[" \xB7 ",e.source]})]})]})}var Ha=S(N(),1);function dS({photos:e,compact:t}){let[n,a]=(0,$a.useState)(new Set),[r,o]=(0,$a.useState)(null),[i,l]=(0,$a.useState)(!1),s=(0,$a.useRef)(null),u=(0,$a.useRef)(null),c=(0,$a.useCallback)(()=>o(null),[]);(0,$a.useLayoutEffect)(()=>{let y=u.current;u.current=null,y!==null&&s.current?.querySelectorAll(".hb-collage-tile")[y]?.focus()},[i]);let p=e.filter(y=>!n.has(y.url));if(!p.length)return null;let d=t?2:3,h=p.slice(0,d),f=p.length-h.length,x=y=>a(w=>new Set(w).add(y)),v=()=>{u.current=d-1,l(!0)},g=(y,w=0)=>(0,Ha.jsxs)("button",{type:"button",className:"hb-collage-tile",...w?{onClick:v,"aria-label":`Show all ${p.length} photos`,"aria-expanded":!1}:{onClick:()=>o(y),"aria-label":y.caption??"Open photo"},children:[(0,Ha.jsx)("img",{src:y.url,alt:"",loading:"lazy",referrerPolicy:"no-referrer",onError:()=>x(y.url)}),w>0?(0,Ha.jsxs)("span",{className:"hb-collage-more","aria-hidden":"true",children:["+",w]}):(y.caption||y.source)&&(0,Ha.jsxs)("span",{className:"hb-collage-text","aria-hidden":"true",children:[y.caption&&(0,Ha.jsx)("span",{className:"hb-collage-caption",children:y.caption}),y.source&&(0,Ha.jsx)("span",{className:"hb-collage-source",children:y.source})]})]},y.url),m=i&&f>0,b=m?["hb-collage","hb-collage-all"]:["hb-collage",`hb-collage-${h.length}`];return t&&b.push("hb-collage-compact"),(0,Ha.jsxs)("div",{ref:s,className:b.join(" "),children:[m?p.map(y=>g(y)):h.map((y,w)=>g(y,w===h.length-1?f:0)),m&&(0,Ha.jsx)("button",{type:"button",className:"hb-collage-fewer","aria-expanded":!0,onClick:()=>{u.current=d-1,l(!1)},children:"Fewer photos"}),r&&(0,Ha.jsx)(zm,{photo:r,onClose:c})]})}var Hr=S(N(),1);function pS({title:e,meta:t,onClose:n,titleId:a,titleRef:r}){return(0,Hr.jsxs)("div",{className:"hb-info-head",children:[(0,Hr.jsxs)("div",{className:"hb-info-heading",children:[(0,Hr.jsx)("div",{className:"hb-info-title",id:a,ref:r,...r?{tabIndex:-1}:{},children:e}),t&&(0,Hr.jsx)("div",{className:"hb-info-meta",children:t})]}),(0,Hr.jsx)("button",{type:"button",className:"hb-info-close","aria-label":"Close details",onClick:n,children:(0,Hr.jsx)("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2.2",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:(0,Hr.jsx)("path",{d:"M6 6l12 12M18 6L6 18"})})})]})}var yt=S(N(),1);function tp({title:e,meta:t,info:n,compact:a,onClose:r,titleId:o,titleRef:i}){let l=(0,wu.useContext)(Co),s=(0,wu.useContext)(ur),{collage:u,captions:c,facts:p,factsAt:d,body:h,actions:f}=(0,wu.useMemo)(()=>g2(n,s),[n,s]),x=l?l([...h,...f]):[],v=d??h.length;return(0,yt.jsxs)(yt.Fragment,{children:[(0,yt.jsx)(pS,{title:e,meta:t,onClose:r,titleId:o,titleRef:i}),(0,yt.jsx)("div",{className:a?"hb-info-body hb-info-compact":"hb-info-body",children:(0,yt.jsx)($l,{children:(0,yt.jsxs)(Wd,{children:[u&&(0,yt.jsx)(dS,{photos:u,compact:a}),c&&(0,yt.jsx)("p",{className:"hb-info-captions",children:c.join(" \xB7 ")}),x.slice(0,v),p&&(0,yt.jsx)(vM,{facts:p}),x.slice(v,h.length),f.length>0&&(0,yt.jsx)("div",{className:"hb-info-actions",children:x.slice(h.length)})]})})})]})}function vM({facts:e}){return(0,yt.jsx)("dl",{className:"hb-info-facts",children:e.map(([t,n],a)=>(0,yt.jsxs)("div",{className:"hb-info-fact",children:[(0,yt.jsx)("dt",{children:(0,yt.jsx)(Z,{text:t})}),(0,yt.jsx)("dd",{children:(0,yt.jsx)(Z,{text:n})})]},a))})}var ku=S(N(),1),hS=14;function fS({title:e,meta:t,info:n,onClose:a}){let r=(0,xa.useRef)(null),o=(0,xa.useContext)(Si)?.open?.anchor,i=(0,xa.useRef)(o);i.current=o;let l=()=>{let u=r.current,c=i.current;if(!u||!c?.isConnected)return;let p=c.getBoundingClientRect(),d=u.getBoundingClientRect(),h=p.left+p.width/2-(d.left+u.clientLeft),f=hS,x=Math.max(d.width-hS,f);u.style.setProperty("--hb-info-notch-x",`${Math.round(Math.min(Math.max(h,f),x))}px`)};(0,xa.useLayoutEffect)(l),(0,xa.useEffect)(()=>{window.addEventListener("scroll",l,!0),window.addEventListener("resize",l);let u=typeof ResizeObserver>"u"||!r.current?null:new ResizeObserver(l);return u?.observe(r.current),()=>{window.removeEventListener("scroll",l,!0),window.removeEventListener("resize",l),u?.disconnect()}},[]);let s=(0,xa.useRef)(a);return s.current=a,(0,xa.useEffect)(()=>{let u=Ro(),c=p=>{if(p.key!=="Escape"||!cr(u))return;let d=document.activeElement;d&&d!==document.body&&!d.closest(".hb-blocks")||(p.stopImmediatePropagation(),s.current())};return window.addEventListener("keydown",c),()=>{window.removeEventListener("keydown",c),Bo(u)}},[]),(0,xa.useEffect)(()=>{let u=typeof window.matchMedia=="function"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;r.current?.scrollIntoView?.({block:"nearest",behavior:u?"auto":"smooth"})},[]),(0,ku.jsxs)("section",{ref:r,className:"hb-info-peek",role:"region","aria-label":Om(e),children:[(0,ku.jsx)("span",{className:"hb-info-peek-notch","aria-hidden":"true"}),(0,ku.jsx)(tp,{title:e,meta:t,info:n,compact:!0,onClose:a})]})}var _m=S(N(),1),wM={has:!1,mark:null,peek:null,open:()=>{}};function Xe({info:e,title:t,meta:n,id:a}){let r=(0,ya.useContext)(Et),o=(0,ya.useContext)(Co),i=(0,ya.useContext)(or),l=(0,ya.useContext)(Si),s=(0,ya.useRef)(null),u=`${i??""}#${a}`,c=(0,ya.useRef)(void 0);(0,ya.useLayoutEffect)(()=>{let x=s.current,v=c.current;c.current=x,!(r||!l||!o||!l.open||!ep(l.open,u,x,v))&&(!e?.length||!x?l.close():l.update({id:u,info:e,title:t,...n?{meta:n}:{},anchor:x},v))});let p=(0,ya.useRef)(l?.recheck);if(p.current=l?.recheck,(0,ya.useLayoutEffect)(()=>()=>p.current?.(),[]),!e?.length||r||!l||!o)return wM;let d=!!l.open&&ep(l.open,u,s.current,c.current),h=()=>{let x=s.current;x&&l.toggle({id:u,info:e,title:t,...n?{meta:n}:{},anchor:x})},f=()=>{l.close(),s.current?.focus({preventScroll:!0})};return{has:!0,mark:(0,_m.jsx)(uS,{ref:s,title:t,expanded:d,onToggle:h}),peek:d&&l.open?.mode==="peek"?(0,_m.jsx)(fS,{title:t,meta:n,info:e,onClose:f}):null,open:h}}var pe=S(N(),1),np=e=>{let[t,n,a]=e.split("-").map(Number);return new Date(t,n-1,a)},Dm=(e,t)=>e.toDateString()===t.toDateString();function kM(e,t){let n=np(e);if(Dm(n,t))return"Today";let a=new Date(t.getFullYear(),t.getMonth(),t.getDate()+1);if(Dm(n,a))return"Tomorrow";let r=(n.getTime()-new Date(t.getFullYear(),t.getMonth(),t.getDate()).getTime())/864e5;return r>0&&r<7?n.toLocaleDateString("en-GB",{weekday:"long"}):`${n.toLocaleDateString("en-GB",{weekday:"short"})} ${n.getDate()} `+n.toLocaleDateString("en-GB",{month:"short"})}function SM(e,t,n){if(!Dm(np(t),n))return e[0];let a=`${String(n.getHours()).padStart(2,"0")}:${String(n.getMinutes()).padStart(2,"0")}`;return e.find(r=>(r.end??r.start)>a)??e.at(-1)}function TM({event:e,id:t}){let n=e.end?`${e.start}\u2013${e.end}`:e.start,a=Xe({info:e.info,title:e.infoTitle??e.title,meta:e.place?`${n} \xB7 ${e.place}`:n,id:t});return a.has?(0,pe.jsxs)(pe.Fragment,{children:[(0,pe.jsxs)("li",{title:e.place,className:"hb-cal-event-open",onClick:a.open,children:[(0,pe.jsx)("span",{className:"hb-cal-event-time",children:e.start}),(0,pe.jsx)("span",{className:"hb-cal-event-title",children:e.title}),a.mark]}),(0,pe.jsx)(ga,{peek:a.peek})]}):(0,pe.jsxs)("li",{title:e.place,children:[(0,pe.jsx)("span",{className:"hb-cal-event-time",children:e.start}),(0,pe.jsx)("span",{className:"hb-cal-event-title",children:e.title})]})}function bS({date:e,title:t,events:n,week:a,ask:r}){let{fill:o}=(0,Lm.useContext)(ue),{chatActions:i}=(0,Lm.useContext)(J),l=new Date,s=np(e),u=SM(n,e,l);return(0,pe.jsx)("div",{className:"hb-card hb-cal",children:(0,pe.jsxs)(Do,{has:n.some(c=>c.info?.length),children:[(0,pe.jsxs)("div",{className:"hb-cal-date",children:[(0,pe.jsx)("span",{className:"hb-cal-weekday",children:s.toLocaleDateString("en-GB",{weekday:"long"})}),(0,pe.jsx)("span",{className:"hb-cal-day",children:s.getDate()}),(0,pe.jsx)("span",{className:"hb-cal-month",children:s.toLocaleDateString("en-GB",{month:"long",year:"numeric"})})]}),(0,pe.jsxs)("div",{className:"hb-cal-mid",children:[(0,pe.jsxs)("div",{className:"hb-cal-next-row",children:[t&&(0,pe.jsx)("span",{className:"hb-cal-title",children:t}),u&&(0,pe.jsxs)("span",{className:"hb-cal-next",children:[(0,pe.jsx)("span",{className:"hb-cal-next-when",children:kM(e,l)}),(0,pe.jsx)("span",{className:"hb-cal-next-time",children:u.end?`${u.start}\u2013${u.end}`:u.start}),(0,pe.jsx)("span",{className:"hb-cal-next-title",children:u.title})]}),r&&(0,pe.jsxs)("button",{type:"button",className:"hb-cal-ask",disabled:!i,onClick:i?()=>o(r):void 0,children:[(0,pe.jsx)(fe,{name:"spark",size:14})," Ask about it"]})]}),n.length?(0,pe.jsx)("ul",{className:"hb-cal-events",children:n.map((c,p)=>(0,pe.jsx)(TM,{event:c,id:`events.${p}`},p))}):(0,pe.jsx)("div",{className:"hb-cal-empty",children:"Nothing planned"})]}),a.length>0&&(0,pe.jsx)("ul",{className:"hb-cal-week","aria-label":"This week",children:a.map(c=>{let p=np(c.date),d=[c.date===e?"is-selected":"",c.count>0?"has-events":""].filter(Boolean).join(" ");return(0,pe.jsxs)("li",{className:d,"aria-label":`${p.toLocaleDateString("en-GB",{weekday:"long",day:"numeric"})}: ${c.count} events`,children:[(0,pe.jsx)("span",{children:p.toLocaleDateString("en-GB",{weekday:"narrow"})}),(0,pe.jsx)("b",{children:p.getDate()}),(0,pe.jsx)("i",{"aria-hidden":"true"})]},c.date)})})]})})}var mS=new Set(["images","image","text","heading","table","chart","kpis","stat","list","link","button","actions","badge","callout","source","divider","row","section","calendar_add","person","quote","weather"]),ap=new Set(["row","section","grid","columns","tabs","heading","text","divider","badge","include"]);function Hm(e){let{info:t,infoTitle:n}=e;return{...t&&{info:t},...n&&{infoTitle:n}}}var NM=6,AM=12,CM=60,Su=0;function gS(){return Su>0}function $m(e,t){return typeof e=="string"&&mS.has(e)?!1:(t.drop(`left out of details: ${e}`),!0)}function xS(e,t,n){if(!Array.isArray(e)){t.drop("details must be a list of blocks");return}let a=[];Su++;try{e.forEach((r,o)=>{let i=t.at(o);r&&typeof r=="object"&&$m(r.type,i)||a.push(...n(r,i,0))})}finally{Su--}for(let r of a)r.type==="section"&&(r.collapsed=!1);if(!a.length){t.drop("details have no block it can draw");return}return U(a,NM,t,"blocks")}function EM(e,t,n,a){if(e!=null){if(Su>0){t.drop("details inside details are left out");return}return xS(e,t,a)}}function qe(e,t,n,a){if(!e||typeof e!="object"||e.info===void 0||e.info===null)return{};let r=EM(e.info,t.at("info"),n,a);if(!r)return{};let o=L(e.info_title,CM);return o?{info:r,infoTitle:o}:{info:r}}function yS(e,t,n,a,r){if(e==null)return;if(Su>0){n.drop("details inside details are left out");return}if(typeof e!="object"||Array.isArray(e)){n.drop("point_info must map x labels to lists of blocks");return}let o=new Set(t.map(String)),i=[];for(let[s,u]of Object.entries(e)){let c=n.at(s);if(!o.has(s)){c.drop(`no such x label: ${s}`);continue}let p=xS(u,c,r);p&&i.push([s,p])}let l=U(i,AM,n,"labels");return l.length?Object.fromEntries(l):void 0}var MM=/^\d{4}-\d{2}-\d{2}$/;function vS(e){let t=M([e],40);if(!t)return;let n=/(?:T|^)(\d{1,2}):(\d{2})/.exec(t);return n?`${n[1].padStart(2,"0")}:${n[2]}`:void 0}var wS=e=>{let t=M([e],40)?.slice(0,10);return t&&MM.test(t)?t:void 0};function kS(e,t,n,a){let r=wS(e.date??e.day);if(!r)return t.drop("calendar needs date as YYYY-MM-DD");let o=[];(te([e.events,e.items])??[]).forEach((l,s)=>{let u=M([l?.title,l?.name],80),c=vS(l?.start??l?.time);if(!u||!c){t.at("events").at(s).drop("event needs a title and a start");return}o.push(_({title:u,start:c,end:vS(l?.end),place:M([l?.place,l?.location],60),...qe(l,t.at("events").at(s),n,a)}))});let i=[];return(te([e.week])??[]).forEach(l=>{let s=wS(l?.date);s&&i.push({date:s,count:Math.max(0,D(l?.count)??0)})}),_({type:"calendar",date:r,title:M([e.title],60),events:U(o.sort((l,s)=>l.start.localeCompare(s.start)),12,t,"events"),week:U(i,7,t,"week"),ask:M([e.ask],120)})}function SS(e){return null}var RM=/^(\d{4})-(\d{2})-(\d{2})$/,BM=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/,OM=160,zM=160,_M=600;function TS(e){if(typeof e!="string")return!1;let t=RM.exec(e)??BM.exec(e);if(!t)return!1;let[n,a,r,o=0,i=0]=t.slice(1).map(Number),l=new Date(Date.UTC(n,a-1,r,o,i));return l.getUTCFullYear()===n&&l.getUTCMonth()===a-1&&l.getUTCDate()===r&&o<24&&i<60}function NS(e,t){let n=Ke([e.title,e.name,e.summary],OM);if(!n)return t.drop("calendar_add needs a title");let a=M([e.start,e.starts,e.date],40);if(!TS(a))return t.drop("calendar_add start must be YYYY-MM-DD or YYYY-MM-DDTHH:MM, a real date");let r=M([e.end,e.ends],40);return r!==void 0&&!TS(r)?(t.at("end").drop("end must be YYYY-MM-DD or YYYY-MM-DDTHH:MM; left out"),r=void 0):r!==void 0&&LM(a,r)&&(t.at("end").drop("end is before start; left out"),r=void 0),_({type:"calendar_add",title:n,start:a,end:r,place:Ke([e.place,e.location],zM),note:Ke([e.note,e.description],_M)})}function LM(e,t){return e.length!==t.length?t.slice(0,10)<e.slice(0,10):t<e}var rp=S(j(),1);var $r=S(N(),1);function DM(e){let t=e.trim().split(/\s+/).filter(Boolean),n=Array.from(t[0]??"")[0]??"",a=t.length>1?Array.from(t[t.length-1])[0]:"";return(n+a).toLocaleUpperCase()}function AS({name:e,role:t,image:n,url:a}){let{remoteImages:r,openOutside:o}=(0,rp.useContext)(ur),[i,l]=(0,rp.useState)(!1);return(0,$r.jsxs)("div",{className:"hb-person",children:[(0,$r.jsx)("div",{className:"hb-person-photo","aria-hidden":"true",children:n&&r&&!i?(0,$r.jsx)("img",{src:n,alt:"",loading:"lazy",referrerPolicy:"no-referrer",onError:()=>l(!0)}):DM(e)}),(0,$r.jsxs)("div",{className:"hb-person-words",children:[(0,$r.jsx)("div",{className:"hb-person-name",children:a&&o?(0,$r.jsx)("a",{href:a,target:"_blank",rel:"noreferrer",children:e}):e}),t&&(0,$r.jsx)("div",{className:"hb-person-role",children:t})]})]})}var HM=120,$M=160;function CS(e,t){let n=Ke([e.name],HM);return n?_({type:"person",name:n,role:M(Sd([e.role,e.subtitle]),$M),image:ru(e.image??e.photo,t,"image"),url:ru(e.url,t,"url")}):t.drop("person needs a name")}var ES=S(j(),1);var yn=S(N(),1),op=5;function UM(e){return`Rated ${Math.round(e*10)/10} of ${op}`}function MS({text:e,source:t,author:n,rating:a,url:r}){let{openOutside:o}=(0,ES.useContext)(ur),i=r&&o?(0,yn.jsx)("a",{href:r,target:"_blank",rel:"noreferrer",children:t}):t;return(0,yn.jsxs)("figure",{className:"hb-quote",children:[(0,yn.jsx)("blockquote",{className:"hb-quote-text",children:`\u201C${e}\u201D`}),(0,yn.jsxs)("figcaption",{className:"hb-quote-by",children:[a!==void 0&&(0,yn.jsxs)("span",{className:"hb-quote-stars",role:"img","aria-label":UM(a),children:[(0,yn.jsx)("span",{className:"hb-quote-stars-fill",style:{width:`${a/op*100}%`},"aria-hidden":"true",children:"\u2605".repeat(op)}),(0,yn.jsx)("span",{"aria-hidden":"true",children:"\u2605".repeat(op)})]}),(0,yn.jsx)("span",{children:n?(0,yn.jsxs)(yn.Fragment,{children:["\u2014 ",n," \xB7 ",i]}):(0,yn.jsxs)(yn.Fragment,{children:["\u2014 ",i]})})]})]})}var jM=600,IM=120,YM=120;function RS(e,t){let n=Ke(Sd([e.text,e.quote]),jM);if(!n)return t.drop("quote needs text");let a=Ke([e.source],IM);if(!a)return t.drop("quote needs a source: the site or person it came from");let r=D(e.rating)??void 0;return e.rating!=null&&(r===void 0||r<0||r>5)&&(t.at("rating").drop("rating is 0 to 5; left out"),r=void 0),_({type:"quote",text:n,source:a,author:M([e.author],YM),rating:r,url:ru(e.url,t,"url")})}var hr=S(N(),1),GM={info:"info",tip:"spark",warn:"alert"};function BS({tone:e,title:t,text:n}){return(0,hr.jsxs)("div",{className:`hb-callout hb-callout-${e}`,children:[(0,hr.jsx)("span",{className:"hb-callout-icon",children:(0,hr.jsx)(fe,{name:GM[e],size:17,stroke:2.2})}),(0,hr.jsxs)("div",{className:"hb-callout-body",children:[t&&(0,hr.jsx)("div",{className:"hb-callout-title",children:(0,hr.jsx)(Z,{text:t})}),(0,hr.jsx)("div",{children:(0,hr.jsx)(Z,{text:n})})]})]})}var Um=S(j(),1);var OS=S(j(),1),R=S(N(),1),ip={medical:{day:["#d9f4ee","#c4e2f4"],night:["#12403f","#183a5c"]},meeting:{day:["#e4e7ff","#ccd6ff"],night:["#23285e","#2e2f72"]},call:{day:["#dcebff","#cbe3ff"],night:["#173a63","#1c4f7a"]},birthday:{day:["#ffe2ea","#ffd6bd"],night:["#5a2236","#6b3426"]},celebration:{day:["#ffe6f1","#e8daff"],night:["#4f2347","#3a2a6b"]},travel:{day:["#d8edff","#ffe6cc"],night:["#173a63","#5b3a24"]},meal:{day:["#ffecd8","#ffd9c4"],night:["#5a3320","#5a2a2a"]},fitness:{day:["#e0f6e3","#cdeef0"],night:["#164a35","#154548"]},card:{day:["#ece6ff","#fbe1ea"],night:["#34296b","#5a2440"]},bill:{day:["#efe9ff","#e2ecff"],night:["#2f2a66","#23366b"]},insurance:{day:["#dff2eb","#e6ecff"],night:["#144636","#263a66"]},delivery:{day:["#fff0d6","#f4e1c8"],night:["#4f3a18","#4a3423"]},school:{day:["#fff4cc","#e0eeff"],night:["#4d4314","#1f3b63"]},show:{day:["#f3dcff","#ffd8e8"],night:["#4a2268","#5c2242"]},general:{day:["#eef0f6","#e5e0f5"],night:["#2a2d3e","#332c4a"]}};function zS(e){let t=ip[e]??ip.general;return{"--ka":t.day[0],"--kb":t.day[1],"--kda":t.night[0],"--kdb":t.night[1]}}function _S({kind:e,size:t=120}){let n=(0,OS.useId)().replace(/[^a-zA-Z0-9]/g,""),a=r=>`url(#${n}${r})`;return(0,R.jsxs)("svg",{width:t,height:t,viewBox:"0 0 120 120","aria-hidden":"true",children:[(0,R.jsxs)("defs",{children:[(0,R.jsxs)("linearGradient",{id:`${n}a`,x1:"0",y1:"0",x2:"1",y2:"1",children:[(0,R.jsx)("stop",{offset:"0",stopColor:"#ffffff"}),(0,R.jsx)("stop",{offset:"1",stopColor:"#dfe3ee"})]}),(0,R.jsxs)("linearGradient",{id:`${n}teal`,x1:"0",y1:"0",x2:"1",y2:"1",children:[(0,R.jsx)("stop",{offset:"0",stopColor:"#5fd3c4"}),(0,R.jsx)("stop",{offset:"1",stopColor:"#2a8fb0"})]}),(0,R.jsxs)("linearGradient",{id:`${n}metal`,x1:"0",y1:"0",x2:"1",y2:"1",children:[(0,R.jsx)("stop",{offset:"0",stopColor:"#f4f6fa"}),(0,R.jsx)("stop",{offset:".5",stopColor:"#b9c1cf"}),(0,R.jsx)("stop",{offset:"1",stopColor:"#7f8898"})]}),(0,R.jsxs)("linearGradient",{id:`${n}navy`,x1:"0",y1:"0",x2:"0",y2:"1",children:[(0,R.jsx)("stop",{offset:"0",stopColor:"#5a6ad8"}),(0,R.jsx)("stop",{offset:"1",stopColor:"#2f3a8f"})]}),(0,R.jsxs)("linearGradient",{id:`${n}pink`,x1:"0",y1:"0",x2:"0",y2:"1",children:[(0,R.jsx)("stop",{offset:"0",stopColor:"#ffb6c8"}),(0,R.jsx)("stop",{offset:"1",stopColor:"#f07a9b"})]}),(0,R.jsxs)("linearGradient",{id:`${n}cream`,x1:"0",y1:"0",x2:"0",y2:"1",children:[(0,R.jsx)("stop",{offset:"0",stopColor:"#fff6e6"}),(0,R.jsx)("stop",{offset:"1",stopColor:"#f6dcb8"})]}),(0,R.jsxs)("linearGradient",{id:`${n}gold`,x1:"0",y1:"0",x2:"1",y2:"1",children:[(0,R.jsx)("stop",{offset:"0",stopColor:"#ffe08a"}),(0,R.jsx)("stop",{offset:"1",stopColor:"#f2a33a"})]}),(0,R.jsxs)("linearGradient",{id:`${n}sky`,x1:"0",y1:"0",x2:"1",y2:"1",children:[(0,R.jsx)("stop",{offset:"0",stopColor:"#7cc4ff"}),(0,R.jsx)("stop",{offset:"1",stopColor:"#3f7de0"})]}),(0,R.jsxs)("linearGradient",{id:`${n}violet`,x1:"0",y1:"0",x2:"1",y2:"1",children:[(0,R.jsx)("stop",{offset:"0",stopColor:"#b7a3ff"}),(0,R.jsx)("stop",{offset:"1",stopColor:"#6f5ae6"})]}),(0,R.jsxs)("linearGradient",{id:`${n}green`,x1:"0",y1:"0",x2:"1",y2:"1",children:[(0,R.jsx)("stop",{offset:"0",stopColor:"#8be0a4"}),(0,R.jsx)("stop",{offset:"1",stopColor:"#2fae86"})]}),(0,R.jsxs)("linearGradient",{id:`${n}kraft`,x1:"0",y1:"0",x2:"1",y2:"1",children:[(0,R.jsx)("stop",{offset:"0",stopColor:"#e9c592"}),(0,R.jsx)("stop",{offset:"1",stopColor:"#c08a52"})]}),(0,R.jsxs)("linearGradient",{id:`${n}coral`,x1:"0",y1:"0",x2:"1",y2:"1",children:[(0,R.jsx)("stop",{offset:"0",stopColor:"#ffb08a"}),(0,R.jsx)("stop",{offset:"1",stopColor:"#f0636b"})]})]}),(0,R.jsx)("ellipse",{cx:"60",cy:"108",rx:"34",ry:"5",fill:"rgba(40,30,60,.12)"}),XM(e,a)]})}function XM(e,t){switch(e){case"medical":return(0,R.jsxs)("g",{children:[(0,R.jsx)("path",{d:"M36 18 C30 40 34 56 52 60 C70 56 74 40 68 18",fill:"none",stroke:t("teal"),strokeWidth:"6",strokeLinecap:"round"}),(0,R.jsx)("circle",{cx:"36",cy:"16",r:"5",fill:t("metal")}),(0,R.jsx)("circle",{cx:"68",cy:"16",r:"5",fill:t("metal")}),(0,R.jsx)("path",{d:"M52 60 C52 76 58 88 76 88",fill:"none",stroke:t("teal"),strokeWidth:"6",strokeLinecap:"round"}),(0,R.jsx)("circle",{cx:"84",cy:"86",r:"14",fill:t("metal")}),(0,R.jsx)("circle",{cx:"84",cy:"86",r:"8",fill:"#dfe6ef",stroke:"#9aa4b4",strokeWidth:"1.5"}),(0,R.jsx)("circle",{cx:"80",cy:"82",r:"2.5",fill:"#fff",opacity:".9"})]});case"meeting":return(0,R.jsxs)("g",{children:[(0,R.jsx)("rect",{x:"46",y:"22",width:"28",height:"16",rx:"6",fill:"none",stroke:"#3a4594",strokeWidth:"5"}),(0,R.jsx)("rect",{x:"20",y:"34",width:"80",height:"58",rx:"12",fill:t("navy")}),(0,R.jsx)("rect",{x:"20",y:"34",width:"80",height:"22",rx:"12",fill:"#6c7ce6",opacity:".55"}),(0,R.jsx)("rect",{x:"53",y:"52",width:"14",height:"12",rx:"3",fill:t("gold")}),(0,R.jsx)("path",{d:"M26 40 h68",stroke:"#fff",strokeOpacity:".35",strokeWidth:"2",strokeLinecap:"round"})]});case"call":return(0,R.jsxs)("g",{children:[(0,R.jsx)("rect",{x:"16",y:"36",width:"64",height:"48",rx:"12",fill:t("sky")}),(0,R.jsx)("path",{d:"M80 52 L104 38 V82 L80 68 Z",fill:"#2f63c4"}),(0,R.jsx)("circle",{cx:"34",cy:"50",r:"5",fill:"#fff",opacity:".85"}),(0,R.jsx)("path",{d:"M24 44 h22",stroke:"#fff",strokeOpacity:".4",strokeWidth:"2",strokeLinecap:"round"})]});case"birthday":return(0,R.jsxs)("g",{children:[(0,R.jsx)("rect",{x:"26",y:"66",width:"68",height:"30",rx:"8",fill:t("pink")}),(0,R.jsx)("path",{d:"M26 72 q8 8 17 0 t17 0 t17 0 t17 0",fill:"#fff4f7"}),(0,R.jsx)("rect",{x:"36",y:"44",width:"48",height:"24",rx:"7",fill:t("cream")}),(0,R.jsx)("path",{d:"M36 50 q6 6 12 0 t12 0 t12 0 t12 0",fill:"#fff"}),[48,60,72].map(n=>(0,R.jsxs)("g",{children:[(0,R.jsx)("rect",{x:n-2.5,y:"28",width:"5",height:"16",rx:"2",fill:n===60?"#7cc4ff":"#b7a3ff"}),(0,R.jsx)("path",{d:`M${n} 18 q4 5 0 9 q-4 -4 0 -9`,fill:t("gold")})]},n)),(0,R.jsxs)("g",{transform:"translate(96 32)",children:[[0,72,144,216,288].map(n=>(0,R.jsx)("ellipse",{cx:"0",cy:"-7",rx:"4.5",ry:"7",fill:"#ff8fb0",transform:`rotate(${n})`},n)),(0,R.jsx)("circle",{r:"4",fill:t("gold")})]})]});case"celebration":return(0,R.jsxs)("g",{children:[(0,R.jsx)("rect",{x:"24",y:"50",width:"72",height:"46",rx:"8",fill:t("violet")}),(0,R.jsx)("rect",{x:"20",y:"38",width:"80",height:"18",rx:"6",fill:"#9b86f5"}),(0,R.jsx)("rect",{x:"55",y:"38",width:"10",height:"58",fill:t("gold")}),(0,R.jsx)("path",{d:"M60 38 C44 18 30 30 46 38 Z M60 38 C76 18 90 30 74 38 Z",fill:t("gold")})]});case"travel":return(0,R.jsxs)("g",{children:[(0,R.jsx)("path",{d:"M20 86 a14 14 0 0 1 22 -12 a18 18 0 0 1 34 4 a12 12 0 0 1 4 24 H26 a12 12 0 0 1 -6 -16 z",fill:"#ffffff",opacity:".95"}),(0,R.jsxs)("g",{transform:"rotate(-18 60 46)",children:[(0,R.jsx)("path",{d:"M14 50 C40 44 80 44 104 48 C110 50 110 54 104 56 C80 60 40 60 14 54 Z",fill:t("sky")}),(0,R.jsx)("path",{d:"M54 50 L40 24 L50 24 L74 50 Z M54 56 L44 76 L54 76 L72 56 Z",fill:"#2f63c4"}),(0,R.jsx)("path",{d:"M18 50 L10 38 L18 38 L28 50 Z",fill:"#2f63c4"}),[66,74,82,90].map(n=>(0,R.jsx)("circle",{cx:n,cy:"50",r:"2",fill:"#fff"},n))]})]});case"meal":return(0,R.jsxs)("g",{children:[(0,R.jsx)("path",{d:"M28 50 h56 v26 a22 22 0 0 1 -22 22 h-12 a22 22 0 0 1 -22 -22 z",fill:t("coral")}),(0,R.jsx)("path",{d:"M84 56 a12 12 0 0 1 0 24",fill:"none",stroke:"#e5556a",strokeWidth:"6"}),(0,R.jsx)("ellipse",{cx:"56",cy:"50",rx:"28",ry:"5",fill:"#7a3b2a",opacity:".8"}),[44,56,68].map(n=>(0,R.jsx)("path",{d:`M${n} 40 q-6 -8 0 -14 q6 -6 0 -14`,fill:"none",stroke:"#c9b6d8",strokeWidth:"3",strokeLinecap:"round"},n))]});case"fitness":return(0,R.jsxs)("g",{transform:"rotate(-20 60 60)",children:[(0,R.jsx)("rect",{x:"34",y:"56",width:"52",height:"8",rx:"4",fill:t("metal")}),(0,R.jsx)("rect",{x:"18",y:"40",width:"16",height:"40",rx:"5",fill:t("green")}),(0,R.jsx)("rect",{x:"86",y:"40",width:"16",height:"40",rx:"5",fill:t("green")}),(0,R.jsx)("rect",{x:"10",y:"48",width:"10",height:"24",rx:"4",fill:"#2a9e7b"}),(0,R.jsx)("rect",{x:"100",y:"48",width:"10",height:"24",rx:"4",fill:"#2a9e7b"})]});case"card":return(0,R.jsxs)("g",{children:[(0,R.jsx)("path",{d:"M58 16 h36 v70 l-6 -4 l-6 4 l-6 -4 l-6 4 l-6 -4 l-6 4 z",fill:"#fff",stroke:"#e3dcf2"}),[30,40,50].map(n=>(0,R.jsx)("path",{d:`M64 ${n} h24`,stroke:"#c9c1e0",strokeWidth:"3",strokeLinecap:"round"},n)),(0,R.jsxs)("g",{transform:"rotate(-12 50 70)",children:[(0,R.jsx)("rect",{x:"12",y:"50",width:"78",height:"48",rx:"9",fill:t("violet")}),(0,R.jsx)("rect",{x:"12",y:"62",width:"78",height:"9",fill:"#4a3bb0",opacity:".7"}),(0,R.jsx)("rect",{x:"22",y:"78",width:"16",height:"11",rx:"2.5",fill:t("gold")}),(0,R.jsx)("path",{d:"M56 86 h24",stroke:"#fff",strokeOpacity:".7",strokeWidth:"3",strokeLinecap:"round"})]})]});case"bill":return(0,R.jsxs)("g",{children:[(0,R.jsx)("path",{d:"M30 14 h60 v84 l-7.5 -6 l-7.5 6 l-7.5 -6 l-7.5 6 l-7.5 -6 l-7.5 6 l-7.5 -6 l-7.5 6 z",fill:"#fff",stroke:"#dfe3f0"}),(0,R.jsx)("circle",{cx:"60",cy:"40",r:"15",fill:t("violet")}),(0,R.jsx)("path",{d:"M60 30 v20 M65 35.5 c0 -2.5 -2.2 -3.5 -5 -3.5 c-3 0 -5 1.5 -5 3.8 c0 5.7 10 2.7 10 8.4 c0 2.4 -2.2 3.8 -5 3.8 c-2.8 0 -5 -1.1 -5 -3.6",fill:"none",stroke:"#fff",strokeWidth:"2.5",strokeLinecap:"round",strokeLinejoin:"round"}),[64,72,80].map((n,a)=>(0,R.jsx)("path",{d:`M40 ${n} h${a===2?22:40}`,stroke:"#cfd4e6",strokeWidth:"3",strokeLinecap:"round"},n))]});case"insurance":return(0,R.jsxs)("g",{children:[(0,R.jsx)("path",{d:"M60 14 L94 26 V54 C94 78 78 94 60 102 C42 94 26 78 26 54 V26 Z",fill:t("green")}),(0,R.jsx)("path",{d:"M60 22 L86 31 V54 C86 73 74 86 60 93 Z",fill:"#fff",opacity:".18"}),(0,R.jsx)("path",{d:"M44 58 L56 70 L78 46",fill:"none",stroke:"#fff",strokeWidth:"7",strokeLinecap:"round",strokeLinejoin:"round"})]});case"delivery":return(0,R.jsxs)("g",{children:[(0,R.jsx)("path",{d:"M60 18 L100 36 V82 L60 100 L20 82 V36 Z",fill:t("kraft")}),(0,R.jsx)("path",{d:"M20 36 L60 54 L100 36",fill:"none",stroke:"#a86f3a",strokeWidth:"2"}),(0,R.jsx)("path",{d:"M60 54 V100",stroke:"#a86f3a",strokeWidth:"2"}),(0,R.jsx)("path",{d:"M40 27 L80 45 V60 L72 56 V49 L33 31 Z",fill:"#f6e2bf"})]});case"school":return(0,R.jsxs)("g",{children:[(0,R.jsx)("path",{d:"M60 24 L108 44 L60 64 L12 44 Z",fill:t("navy")}),(0,R.jsx)("path",{d:"M32 54 V76 C32 84 88 84 88 76 V54 L60 66 Z",fill:"#3a4594"}),(0,R.jsx)("path",{d:"M100 47 V74",stroke:t("gold"),strokeWidth:"3"}),(0,R.jsx)("circle",{cx:"100",cy:"78",r:"5",fill:t("gold")})]});case"show":return(0,R.jsxs)("g",{transform:"rotate(-10 60 60)",children:[(0,R.jsx)("path",{d:"M14 36 h92 v14 a10 10 0 0 0 0 20 v14 h-92 v-14 a10 10 0 0 0 0 -20 z",fill:t("coral")}),(0,R.jsx)("path",{d:"M78 38 v44",stroke:"#fff",strokeOpacity:".7",strokeWidth:"2.5",strokeDasharray:"4 5"}),(0,R.jsx)("path",{d:"M30 52 h36 M30 64 h24",stroke:"#fff",strokeOpacity:".85",strokeWidth:"4",strokeLinecap:"round"}),(0,R.jsx)("path",{d:"M92 52 l3 6 6 1 -4.5 4 1 6 -5.5 -3 -5.5 3 1 -6 -4.5 -4 6 -1 z",fill:t("gold")})]});default:return(0,R.jsxs)("g",{children:[(0,R.jsx)("rect",{x:"22",y:"24",width:"76",height:"74",rx:"14",fill:"#fff",stroke:"#e1e4ef"}),(0,R.jsx)("path",{d:"M22 38 a14 14 0 0 1 14 -14 h48 a14 14 0 0 1 14 14 v8 h-76 z",fill:t("coral")}),(0,R.jsx)("rect",{x:"38",y:"16",width:"6",height:"16",rx:"3",fill:"#8a91a6"}),(0,R.jsx)("rect",{x:"76",y:"16",width:"6",height:"16",rx:"3",fill:"#8a91a6"}),[0,1,2].map(n=>[0,1,2,3].map(a=>(0,R.jsx)("rect",{x:34+a*14,y:56+n*12,width:"8",height:"6",rx:"2",fill:n===1&&a===2?"#f0636b":"#d8dceb"},`${n}${a}`)))]})}}var Pe=S(N(),1),qM=e=>{let[t,n,a]=e.split("-").map(Number);return new Date(t,n-1,a)};function VM({item:e,compact:t,id:n}){let{fill:a}=(0,Um.useContext)(ue),{chatActions:r}=(0,Um.useContext)(J),o=Xe({info:e.info,title:e.infoTitle??e.title,meta:e.time??e.amount,id:n}),i=qM(e.date),l=(0,Pe.jsxs)("button",{type:"button",className:"hb-up-card",style:zS(e.kind),disabled:!r,onClick:r?()=>a(e.ask??`Tell me about ${e.title}`):void 0,children:[(0,Pe.jsxs)("span",{className:"hb-up-top",children:[(0,Pe.jsxs)("span",{children:[(0,Pe.jsxs)("span",{className:"hb-up-weekday",children:[i.toLocaleDateString("en-GB",{weekday:"short"}),e.source&&(0,Pe.jsx)("span",{className:"hb-up-source",title:e.source==="mail"?"From mail":"From calendar",children:(0,Pe.jsx)(fe,{name:e.source==="mail"?"mail":"cal",size:11,stroke:2.4})})]}),(0,Pe.jsx)("span",{className:"hb-up-day",children:i.getDate()})]}),(0,Pe.jsx)(_S,{kind:e.kind,size:t?36:56})]}),(0,Pe.jsx)("span",{className:"hb-up-title",children:e.title}),e.state&&e.stateText&&(0,Pe.jsx)("span",{className:`hb-up-state hb-up-state-${e.state}`,children:e.stateText}),(e.time||e.amount)&&(0,Pe.jsx)("span",{className:"hb-up-meta",children:e.time??e.amount})]});return o.has?(0,Pe.jsxs)(Pe.Fragment,{children:[(0,Pe.jsxs)("div",{className:"hb-up-cell",children:[l,o.mark]}),(0,Pe.jsx)(ga,{peek:o.peek})]}):l}function LS({title:e,items:t,compact:n}){return(0,Pe.jsxs)("div",{className:"hb-up",children:[e&&(0,Pe.jsx)("div",{className:"hb-up-heading",children:e}),(0,Pe.jsx)(Do,{has:t.some(a=>a.info?.length),inline:n,children:(0,Pe.jsx)("div",{className:n?"hb-up-row hb-up-compact":"hb-up-row",children:t.map((a,r)=>(0,Pe.jsx)(VM,{item:a,compact:n,id:`items.${r}`},r))})})]})}var KM=["overdue","today","soon"],FM={flight:"travel",trip:"travel",train:"travel",appointment:"medical",dentist:"medical",doctor:"medical",order:"delivery",package:"delivery",parcel:"delivery",shopping:"delivery",payment:"bill",invoice:"bill",dinner:"meal",lunch:"meal",brunch:"meal",gym:"fitness",workout:"fitness",run:"fitness",wedding:"celebration",party:"celebration",concert:"show",event:"show",class:"school"};function ZM(e){let t=M([e],30)?.toLowerCase()??"";return t in ip?t:FM[t]??"general"}function DS(e,t,n,a){let r=[];return(te([e.items,e.events])??[]).forEach((o,i)=>{let l=M([o?.date],40)?.slice(0,10),s=M([o?.title,o?.name],80);if(!l||!/^\d{4}-\d{2}-\d{2}$/.test(l)||!s){t.at("items").at(i).drop("item needs a date and a title");return}let u=o?.source==="mail"||o?.source==="calendar"?o.source:void 0,c=KM.includes(o?.state)?o.state:void 0;r.push(_({date:l,title:s,kind:ZM(o?.kind),time:M([o?.time],20),amount:zr([o?.amount],20),source:u,ask:M([o?.ask],160),state:c,stateText:c?M([o?.stateText],40):void 0,...qe(o,t.at("items").at(i),n,a)}))}),r.length?_({type:"upnext",title:M([e.title],60),items:U(r,12,t,"items"),compact:e.compact===!0?!0:void 0}):t.drop("upnext has no item with a date and a title")}var Ai=S(N(),1),jm=e=>`${Math.round(e)}\xB0`;function HS({temp:e,place:t,condition:n,high:a,low:r}){let o=[a!==void 0?`High ${jm(a)}`:null,r!==void 0?`${jm(r)} tonight`:null].filter(Boolean).join(" \xB7 ");return(0,Ai.jsxs)("div",{className:"hb-card hb-weather",children:[(0,Ai.jsx)("span",{className:"hb-weather-temp",children:jm(e)}),(0,Ai.jsxs)("span",{className:"hb-weather-text",children:[(0,Ai.jsx)("span",{className:"hb-weather-where",children:n?`${n} in ${t}`:t}),o&&(0,Ai.jsx)("span",{className:"hb-weather-range",children:o})]})]})}function $S(e,t){let n=D(e.temp),a=M([e.place,e.city],80);return n===null||!a?(t.drop("weather needs a temp and a place"),null):_({type:"weather",temp:n,place:a,condition:M([e.condition,e.sky],40),high:D(e.high)??void 0,low:D(e.low)??void 0})}var wa=S(j(),1);var Ot=S(N(),1);function QM(e){return typeof e.value=="number"&&!e.unit&&Number.isInteger(e.value)&&e.value>=1800&&e.value<=2100}var PM=/^[$₹€£¥]$/;function US(e,{full:t=!1}={}){if(e.value===null)return"no data";if(typeof e.value=="string")return e.value;if(QM(e))return String(e.value);let n=!t&&Math.abs(e.value)>=cu;if(n&&e.unit&&PM.test(e.unit))return C(e.value,e.unit);let a=rr(e.value,e.unit);if(a!==null)return a;let r=n?C(e.value):dt(e.value,{digits:Math.abs(e.value)>=1e3?0:1});return e.unit==="%"||e.unit?.startsWith("/")?`${r}${e.unit}`:e.unit?`${r} ${e.unit}`:r}function Xl({item:e,trendColour:t,mark:n,onTap:a}){let r=US(e),o=US(e,{full:!0}),i=Ad(e.change,e.change_unit),l=typeof e.value=="string",s=e.value===null,u=["hb-kpi-value",l?"hb-kpi-value-text":"",s?"hb-kpi-value-empty":""].filter(Boolean).join(" ");return(0,Ot.jsxs)("div",{className:n?"hb-card hb-kpi hb-kpi-info":"hb-card hb-kpi",onClick:a,children:[(0,Ot.jsx)("div",{className:"hb-kpi-label",children:e.label}),(0,Ot.jsx)("div",{className:u,title:o!==r?o:void 0,children:r}),i&&(0,Ot.jsx)("div",{className:JM(e),children:i}),e.trend&&(0,Ot.jsx)(e8,{values:e.trend,colour:t}),n]})}function WM({item:e,trendColour:t,id:n}){let a=Xe({info:e.info,title:e.infoTitle??e.label,id:n});return a.has?(0,Ot.jsxs)(Ot.Fragment,{children:[(0,Ot.jsx)(Xl,{item:e,trendColour:t,mark:a.mark,onTap:a.open}),(0,Ot.jsx)(ga,{peek:a.peek})]}):(0,Ot.jsx)(Xl,{item:e,trendColour:t})}function YS({items:e}){let t=e.filter(n=>n.trend).length>=2;return(0,Ot.jsx)(Do,{has:e.some(n=>n.info?.length),children:(0,Ot.jsx)("div",{className:"hb-kpis",children:e.map((n,a)=>(0,Ot.jsx)(WM,{item:n,trendColour:t?oe(a):void 0,id:`items.${a}`},a))})})}function JM(e){let t=e.change??0;return`hb-kpi-change ${t>0?"hb-kpi-up":t<0?"hb-kpi-down":"hb-kpi-flat"}${e.invert_tone?" hb-kpi-invert":""}`}var GS=120,Im=28,jS=2;function e8({values:e,colour:t}){return(0,Ot.jsx)("svg",{className:"hb-kpi-spark",viewBox:`0 0 ${GS} ${Im}`,preserveAspectRatio:"none","aria-hidden":"true",children:(0,Ot.jsx)("path",{d:t8(e),style:t?{stroke:t}:void 0})})}function t8(e){let t=e.filter(u=>u!==null);if(!t.length)return"";let n=Math.min(...t),a=Math.max(...t),r=Im-2*jS,o=u=>a===n?Im/2:jS+(1-(u-n)/(a-n))*r,i=u=>u/(e.length-1)*GS,l="",s=!1;return e.forEach((u,c)=>{if(u===null){s=!1;return}l+=`${s?"L":"M"}${IS(i(c))} ${IS(o(u))}`,s=!0}),l}function IS(e){return Math.round(e*10)/10}var Ym=S(j(),1);var qt=S(N(),1);function n8({item:e,index:t}){let{externalResources:n}=(0,Ym.useContext)(J),a=e.url&&n?(0,qt.jsx)("a",{href:e.url,target:"_blank",rel:"noreferrer",children:e.label}):(0,qt.jsxs)("span",{children:[e.label,e.url&&!n?" (link unavailable)":""]});return(0,qt.jsxs)("li",{className:"hb-source-row",children:[(0,qt.jsx)("span",{className:"hb-source-n","aria-hidden":"true",children:t+1}),a,e.kind&&(0,qt.jsx)("span",{className:`hb-source-kind hb-source-kind-${e.kind}`,children:e.kind}),e.accessed&&(0,qt.jsxs)("span",{className:"hb-source-accessed",children:["accessed ",e.accessed]}),e.note&&(0,qt.jsx)("span",{className:"hb-source-note",children:e.note})]})}function ql({text:e,url:t,title:n,items:a}){let{externalResources:r}=(0,Ym.useContext)(J);return a?.length?(0,qt.jsxs)("div",{className:"hb-source hb-source-list",children:[n&&(0,qt.jsx)("div",{className:"hb-source-head",children:n}),(0,qt.jsx)("ol",{className:"hb-source-rows",children:a.map((o,i)=>(0,qt.jsx)(n8,{item:o,index:i},`${o.label}-${i}`))})]}):e?t?r?(0,qt.jsx)("div",{className:"hb-source",children:(0,qt.jsx)("a",{href:t,target:"_blank",rel:"noreferrer",children:e})}):(0,qt.jsxs)("div",{className:"hb-source",children:[e," (link unavailable)"]}):(0,qt.jsx)("div",{className:"hb-source",children:e}):null}var rT=S(j(),1);var zt=S(j(),1);function Ci(e){return!e||e==="\u2013"}function Ur(e){let t=e.replace(/,/g,"").replace(/^−/,"-"),n=/^([-+]?)[^\d\-+]{0,3}([-+]?\d+(?:\.\d+)?)/.exec(t);if(!n)return null;let a=Number(n[2]);return n[1]==="-"?-a:a}function XS(e,t){let n=e.map((r,o)=>o);if(!t)return n;let a=t.direction==="up"?1:-1;return n.sort((r,o)=>{let i=e[r][t.column]??"",l=e[o][t.column]??"";return Ci(i)||Ci(l)?a8(i,l):a*r8(i,l)})}function a8(e,t){let n=Ci(e),a=Ci(t);return n&&a?0:n?1:-1}function r8(e,t){let n=Ur(e),a=Ur(t);return n!==null&&a!==null?n-a:e.localeCompare(t,void 0,{numeric:!0,sensitivity:"base"})}function qS(e,t){return!e||e.column!==t?{column:t,direction:"up"}:e.direction==="up"?{column:t,direction:"down"}:null}function lp(e,t){let n=e.map(a=>a[t]??"").filter(a=>!Ci(a));return n.length>0&&n.every(a=>Ur(a)!==null)}function sp(e,t="text"){return(t==="text"||t==="link")&&e.length>28}function va(e,t){return e?e.value===void 0?e.text:t.kind==="currency"?rr(e.value,t.unit)??dt(e.value):t.kind==="percent"?Cd(e.value):t.kind==="number"||t.kind==="bar"?dt(e.value):e.text:"\u2013"}function VS(e,t){if(!lp(e,t)||!e.some(o=>/^[-+−]/.test(o[t]??"")))return!1;let n=e.map(o=>(o[t]??"").trim()).filter(o=>!Ci(o)),a=n.every(o=>o.endsWith("%")),r=n.every(o=>/^[-+−]/.test(o)||Ur(o)===0);return a||r}function KS(e){let t=Ur(e);return t===null||t===0?null:t>0?"up":"down"}function FS(e,t){let n=t>0?Math.abs(e)/t*50:0;return{left:e<0?50-n:50,width:n}}var o8=/^([-+−]?)([$₹€£¥]?)(\d{1,3}(?:,\d{2,3})+|\d+)(\.\d+)?$/;function ZS(e){let t=o8.exec(e.trim());if(!t)return null;let[,n,a,r,o=""]=t;if(!a&&!r.includes(","))return null;let i=Number(r.replace(/,/g,"")+o);if(i<cu)return null;let l=n==="-"||n==="\u2212"?-i:i,s=a||void 0,u=n==="+"?"+":"";return{short:u+C(l,s),full:u+C(l,s,{full:!0})}}function i8(e,t){let n=[];for(let a of t){let r=e.cells[a.id];r&&(n.push(r.text,va(r,a)),r.value!==void 0&&n.push(String(r.value)))}for(let a of e.sources)n.push(a.label);return n.filter(Boolean).join(" ")}function QS(e,t,n){let a=n.trim().toLowerCase();return a?i8(e,t).toLowerCase().includes(a):!0}function fr(e,t){return JSON.stringify([t.map(n=>{let a=e.cells[n.id];return a?[n.id,a.text,a.value??null,a.url??null]:null}),e.sources.map(n=>[n.label,n.url??null])])}function PS(e,t,n){if(!n.length)return n;let a=new Set(e.map(r=>fr(r,t)));return n.filter(r=>a.has(r))}function Gm(e,t,n){let a=new Set(n);return e.filter(r=>a.has(fr(r,t)))}function l8(e,t){let n=e.sources.map(o=>o.label).join(", "),a=t.some(o=>o.kind==="sources"),r=t.map(o=>o.kind==="sources"?n||va(void 0,o):va(e.cells[o.id],o));return!a&&n&&r.push(`[${n}]`),r.join(" | ")}function WS(e,t,n,a){let r=Gm(n,t,a);return[`${e?`${e}:`:"Table:"}`,t.map(o=>o.label).join(" | "),...r.map(o=>l8(o,t))].join(`
`)}var s8=new Uint32Array([1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298]);function br(e,t){return e>>>t|e<<32-t}function u8(e){let t=new TextEncoder().encode(e),n=new Uint8Array(Math.ceil((t.length+9)/64)*64);n.set(t),n[t.length]=128;let a=new DataView(n.buffer),r=t.length*8;a.setUint32(n.length-8,Math.floor(r/4294967296)),a.setUint32(n.length-4,r>>>0);let o=new Uint32Array([1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225]),i=new Uint32Array(64);for(let l=0;l<n.length;l+=64){for(let v=0;v<16;v++)i[v]=a.getUint32(l+v*4);for(let v=16;v<64;v++){let g=i[v-15],m=i[v-2],b=br(g,7)^br(g,18)^g>>>3,y=br(m,17)^br(m,19)^m>>>10;i[v]=i[v-16]+b+i[v-7]+y>>>0}let s=o[0],u=o[1],c=o[2],p=o[3],d=o[4],h=o[5],f=o[6],x=o[7];for(let v=0;v<64;v++){let g=br(d,6)^br(d,11)^br(d,25),m=d&h^~d&f,b=x+g+m+s8[v]+i[v]>>>0,y=br(s,2)^br(s,13)^br(s,22),w=s&u^s&c^u&c,k=y+w>>>0;x=f,f=h,h=d,d=p+b>>>0,p=c,c=u,u=s,s=b+k>>>0}o[0]=o[0]+s>>>0,o[1]=o[1]+u>>>0,o[2]=o[2]+c>>>0,o[3]=o[3]+p>>>0,o[4]=o[4]+d>>>0,o[5]=o[5]+h>>>0,o[6]=o[6]+f>>>0,o[7]=o[7]+x>>>0}return Array.from(o,l=>l.toString(16).padStart(8,"0")).join("")}function JS(e){let t=["genui-sent-rows-v1",e.caption??null,e.columns.map(n=>[n.id,n.label,n.kind,n.align??null,n.tone??null,n.max??null,n.unit??null]),e.rows.map(n=>[e.columns.map(a=>{let r=n.cells[a.id];return r?[r.text,r.value??null,r.url??null,r.tone??null]:null}),n.sources.map(a=>[a.label,a.url??null])]),e.filterable,e.interactive,e.page,e.aggregates.map(n=>[n.column,n.op,n.label])];return`sha256:${u8(JSON.stringify(t))}`}function eT(e,t){if(!e.interactive||e.rows.length>30||t.length===0)return null;let n=new Set(t),a=[];return e.rows.forEach((r,o)=>{n.has(fr(r,e.columns))&&a.push(o)}),a.length===0?null:{kind:"sentRows",version:1,table:JS(e),rows:a}}function tT(e,t){if(!t.interactive||t.rows.length>30||e===null||typeof e!="object"||Array.isArray(e))return null;let n=e;if(Object.keys(n).length!==4||!Object.hasOwn(n,"kind")||!Object.hasOwn(n,"version")||!Object.hasOwn(n,"table")||!Object.hasOwn(n,"rows")||n.kind!=="sentRows"||n.version!==1||typeof n.table!="string"||!/^sha256:[0-9a-f]{64}$/.test(n.table)||n.table!==JS(t)||!Array.isArray(n.rows)||n.rows.length===0||n.rows.length>t.rows.length)return null;let a=[],r=-1;for(let l of n.rows){if(typeof l!="number"||!Number.isInteger(l)||l<0||l>=t.rows.length||l<=r)return null;a.push(l),r=l}let o=new Set(a.map(l=>fr(t.rows[l],t.columns))),i=new Set(a);for(let l=0;l<t.rows.length;l++)if(o.has(fr(t.rows[l],t.columns))!==i.has(l))return null;return{kind:"sentRows",version:1,table:n.table,rows:a}}var V=S(N(),1),up=10;function c8(e,t){let n=e.map(a=>a.cells[t.column]?.value).filter(a=>a!==void 0);return t.op==="count"?n.length:n.length?t.op==="sum"?n.reduce((a,r)=>a+r,0):t.op==="avg"?n.reduce((a,r)=>a+r,0)/n.length:t.op==="min"?Math.min(...n):Math.max(...n):null}function d8(e){return{sum:"Total",avg:"Average",min:"Lowest",max:"Highest",count:"Count"}[e]}function p8(e){return e?"Send":"Select"}function nT(e){let{caption:t,columns:n,rows:a,filterable:r,page:o,aggregates:i,interactive:l,path:s}=e,u=(0,zt.useContext)(xi),c=(0,zt.useContext)(_r),p=u!==null&&l&&typeof s=="string"&&s.length>0?s:null,d=(0,zt.useSyncExternalStore)(u?.subscribe??v2,()=>p!==null&&u!==null?u.getRecord(p):null,()=>null),h=p!==null?tT(d??c?.read(p),e):null,f=new Set(h?.rows??[]),[x,v]=(0,zt.useState)(""),[g,m]=(0,zt.useState)(o),[b,y]=(0,zt.useState)([]),[w,k]=(0,zt.useState)(null),T=(0,zt.useRef)(0),{send:B}=(0,zt.useContext)(ue),{chatActions:O}=(0,zt.useContext)(J),E=PS(a,n,b);E.length!==b.length&&y(E);let H=r||l,$=(0,zt.useMemo)(()=>H?a.filter(he=>QS(he,n,x)):a,[a,n,x,H]),A=Math.max(1,Math.ceil($.length/up)),Y=Math.min(g,A),xe=$.slice((Y-1)*up,Y*up),je=(0,zt.useMemo)(()=>{let he=new Map,Aa=new Map;for(let kn of a){let Dn=fr(kn,n),Sn=he.get(Dn)??0;he.set(Dn,Sn+1),Aa.set(kn,`${Dn}#${Sn}`)}return Aa},[a,n]),I=Gm(a,n,b),F=WS(t,n,a,b),Ft=n.length+(l?1:0),ja=a.some(he=>he.info?.length);return(0,V.jsxs)("div",{className:`hb-card hb-table-card hb-table hb-table-structured${l?" hb-table-interactive":""}`,children:[(0,V.jsx)("div",{className:"hb-table-x",children:(0,V.jsxs)("table",{className:"hb-table-grid",children:[t&&(0,V.jsx)("caption",{className:"hb-table-caption",children:t}),(0,V.jsx)("thead",{children:(0,V.jsxs)("tr",{children:[l&&(0,V.jsx)("th",{className:"hb-pick",scope:"col","aria-label":"Select"}),n.map((he,Aa)=>(0,V.jsx)("th",{scope:"col",className:aT(he.align,ja&&Aa===0),children:he.label},he.id))]})}),(0,V.jsxs)("tbody",{children:[xe.map((he,Aa)=>{let kn=fr(he,n),Dn=n[0]?va(he.cells[n[0].id],n[0]):"";return(0,V.jsx)(h8,{row:he,rows:a,columns:n,id:`rows.${a.indexOf(he)}`,first:Dn,span:Ft,sticky:ja,previouslySent:f.has(a.indexOf(he)),pick:l?{checked:b.includes(kn),onChange:()=>y(Sn=>Sn.includes(kn)?Sn.filter(Hp=>Hp!==kn):[...Sn,kn]),label:`Select row ${Dn||`#${(Y-1)*up+Aa+1}`}`}:null},je.get(he)??fr(he,n))}),!xe.length&&(0,V.jsx)("tr",{children:(0,V.jsx)("td",{colSpan:Ft,className:"hb-table-empty-cell",children:H&&x.trim()?`Nothing matches \u201C${x.trim()}\u201D.`:"No rows match."})})]}),i.length>0&&(0,V.jsx)("tfoot",{children:(0,V.jsxs)("tr",{children:[l&&(0,V.jsx)("td",{className:"hb-pick"}),n.map((he,Aa)=>{let kn=i.find(Sn=>Sn.column===he.id);if(!kn)return(0,V.jsx)("td",{},he.id);let Dn=c8($,kn);return(0,V.jsxs)("td",{children:[(0,V.jsx)("span",{className:"hb-table-aggregate-label",children:Aa===0?kn.label:d8(kn.op)}),Dn!==null?` ${dt(Dn)}`:` ${va(void 0,he)}`]},he.id)})]})})]})}),(H||A>1||l)&&(0,V.jsxs)("div",{className:"hb-table-tools",children:[H&&(0,V.jsx)("input",{type:"search",value:x,placeholder:"Filter rows","aria-label":"Filter rows",onChange:he=>{v(he.target.value),m(1)}}),l&&(0,V.jsxs)("button",{type:"button",className:"hb-pill hb-table-send",title:O?I.length?F:"Tick a row, then send it":"No chat here.","aria-label":I.length?`Send ${I.length} selected ${I.length===1?"row":"rows"} to the chat`:"Select a row to send to the chat",disabled:!O||!I.length,onClick:async()=>{if(!O||!I.length)return;let he=p!==null?eT(e,b):null,Aa=u!==null&&p!==null&&he!==null?u.begin(p,he):null,kn=++T.current;k({text:F,where:"pending"});let Dn="unknown";try{let Sn=await B(F,{force:!0});typeof Sn=="string"&&Object.prototype.hasOwnProperty.call(_a,Sn)&&(Dn=Sn)}catch{}u!==null&&Aa!==null&&u.finish(Aa,Dn,c!==null?(Sn,Hp)=>{c.edit(Sn,Hp)}:void 0),kn===T.current&&k({text:F,where:Dn})},children:[(0,V.jsx)(fe,{name:"spark",size:14,stroke:2.2}),(0,V.jsx)("span",{className:"hb-pill-label",children:p8(I.length)})]}),A>1&&(0,V.jsxs)("div",{className:"hb-table-pages",children:[(0,V.jsx)("button",{type:"button",disabled:Y===1,onClick:()=>m(Math.max(1,Y-1)),"aria-label":"Previous page",children:"\u2039"}),(0,V.jsxs)("span",{children:["Page ",Y," of ",A]}),(0,V.jsx)("button",{type:"button",disabled:Y===A,onClick:()=>m(Math.min(A,Y+1)),"aria-label":"Next page",children:"\u203A"})]})]}),l&&(0,V.jsx)("div",{className:"hb-table-status",role:"status","aria-live":"polite",children:O?w&&w.text===F?w.where==="pending"?"Pending\u2026":_a[w.where]:"":"Sending unavailable in this view."})]})}function aT(e,t,n=!1){let a=[e?`hb-align-${e}`:"",t?"hb-table-sticky-first":"",n?"hb-wrap":""].filter(Boolean);return a.length?a.join(" "):void 0}function h8({row:e,rows:t,columns:n,id:a,first:r,span:o,sticky:i,pick:l,previouslySent:s}){let{externalResources:u}=(0,zt.useContext)(J),c=Xe({info:e.info,title:e.infoTitle??r,id:a}),p=d=>{d.target.closest("a, button, input, .hb-pick")||c.open()};return(0,V.jsxs)(V.Fragment,{children:[(0,V.jsxs)("tr",{className:c.has?"hb-table-row-open":void 0,onClick:c.has?p:void 0,children:[l&&(0,V.jsx)("td",{className:"hb-pick",children:(0,V.jsx)("input",{type:"checkbox",checked:l.checked,onChange:l.onChange,"aria-label":l.label})}),n.map((d,h)=>(0,V.jsxs)("td",{className:aT(d.align,i&&h===0,sp(e.cells[d.id]?.text??"",d.kind)),children:[d.kind==="sources"?(0,V.jsx)("span",{className:"hb-table-sources",children:e.sources.length?e.sources.map((f,x)=>u&&f.url?(0,V.jsx)("a",{href:f.url,target:"_blank",rel:"noreferrer",children:f.label},x):(0,V.jsx)("span",{children:f.label},x)):(0,V.jsx)("span",{className:"hb-table-empty",children:va(void 0,d)})}):d.kind==="bar"?(0,V.jsxs)("span",{className:"hb-table-bar",children:[(0,V.jsx)("span",{className:"hb-table-bar-fill",style:{width:`${Math.min(100,Math.max(0,(e.cells[d.id]?.value??0)/(d.max??Math.max(1,...t.map(f=>f.cells[d.id]?.value??0)))*100))}%`}}),(0,V.jsx)("span",{className:"hb-table-bar-value",children:va(e.cells[d.id],d)})]}):d.kind==="badge"?(0,V.jsx)("span",{className:`hb-chip hb-chip-${e.cells[d.id]?.tone??d.tone??"plain"}`,children:va(e.cells[d.id],d)}):d.kind==="link"&&u&&e.cells[d.id]?.url?(0,V.jsx)("a",{href:e.cells[d.id].url,target:"_blank",rel:"noreferrer",children:va(e.cells[d.id],d)}):(0,V.jsx)("span",{children:va(e.cells[d.id],d)}),h===0&&s&&(0,V.jsx)("span",{className:"hb-chip hb-chip-good hb-table-previously-sent",role:"img","aria-label":`Previously sent row ${r||`#${t.indexOf(e)+1}`}`,title:"Previously sent",children:" \u2713 Sent"}),h===0&&e.sources.length>0&&d.kind!=="sources"&&(0,V.jsx)("span",{className:"hb-table-source-hint","aria-label":`Sources: ${e.sources.map(f=>f.label).join(", ")}`,children:"\u2022"}),h===0&&c.mark]},d.id))]}),c.peek&&(0,V.jsx)("tr",{className:"hb-info-peek-row",children:(0,V.jsx)("td",{colSpan:o,children:c.peek})})]})}var $e=S(N(),1),f8=3;function cp(e){if("structured"in e&&e.structured)return(0,$e.jsx)(nT,{...e});let{columns:t,rows:n,highlight:a,caption:r}=e,[o,i]=(0,rT.useState)(null),l=XS(n,o),s=a&&"row"in a?a.row:-1,u=a&&"column"in a?a.column:-1,c=t.map((v,g)=>lp(n,g)),p=t.map((v,g)=>VS(n,g)),d=t.map((v,g)=>p[g]?m8(n,g):0),h=n.length>=f8,f=t.every(v=>!v.trim()),x=(v,g,m="")=>[c[v]?"hb-num":"",v===0?"hb-first":"",v===u?"hb-best-col":"",sp(g)?"hb-wrap":"",m].filter(Boolean).join(" ");return(0,$e.jsxs)("div",{className:"hb-card hb-table-card",children:[r&&(0,$e.jsx)("div",{className:"hb-chart-title hb-table-caption",children:(0,$e.jsx)(Z,{text:r})}),(0,$e.jsx)("div",{className:"hb-table-scroll",children:(0,$e.jsxs)("table",{className:t.length>=3?"hb-table hb-table-wide":"hb-table",children:[!f&&(0,$e.jsx)("thead",{children:(0,$e.jsx)("tr",{children:t.map((v,g)=>(0,$e.jsx)("th",{"aria-sort":x8(o,g),className:x(g,v,o?.column===g?"hb-sorted":""),children:(0,$e.jsxs)("button",{type:"button",onClick:()=>i(qS(o,g)),children:[(0,$e.jsx)("span",{children:v}),(0,$e.jsx)("span",{className:"hb-sort","aria-hidden":"true",children:g8(o,g)}),g===u&&(0,$e.jsx)("span",{className:"hb-chip hb-chip-soft",children:"Best"})]})},g))})}),(0,$e.jsxs)("tbody",{children:[!n.length&&(0,$e.jsx)("tr",{children:(0,$e.jsx)("td",{className:"hb-table-empty",colSpan:t.length,children:"No rows to show."})}),l.map(v=>(0,$e.jsx)("tr",{className:v===s?"hb-best":void 0,children:n[v].map((g,m)=>{let b=ZS(g),y=p[m]?KS(g):null,w=p[m]&&h?Ur(g):null;return(0,$e.jsxs)("td",{className:x(m,g,y?`hb-${y}`:""),title:b?.full,children:[w!==null&&(0,$e.jsx)(b8,{value:w,largest:d[m]}),b?b.short:(0,$e.jsx)(Z,{text:g}),m===0&&v===s&&(0,$e.jsx)("span",{className:"hb-chip hb-chip-soft",children:"Best"})]},m)})},v))]})]})})]})}function b8({value:e,largest:t}){let{left:n,width:a}=FS(e,t);return(0,$e.jsxs)("span",{className:"hb-mini","aria-hidden":"true",children:[(0,$e.jsx)("span",{className:"hb-mini-zero"}),(0,$e.jsx)("span",{className:"hb-mini-bar",style:{left:`${n}%`,width:`${a}%`}})]})}function m8(e,t){return Math.max(0,...e.map(n=>Math.abs(Ur(n[t])??0)))}function g8(e,t){return!e||e.column!==t?"\u2195":e.direction==="up"?"\u2191":"\u2193"}function x8(e,t){if(!(!e||e.column!==t))return e.direction==="up"?"ascending":"descending"}var y8="divided by zero",lT="non-finite result",dp="unknown reference",v8="unknown operator",Ho="wrong operand type",Tu={add:2,sub:2,mul:2,div:2,eq:2,lt:2,lte:2,and:2,or:2,not:1,if:3},Oj=Object.keys(Tu),w8=/^[A-Za-z][A-Za-z0-9_-]{0,63}$/,oT=new Set(["__proto__","prototype","constructor"]),k8=200,S8=6,at=e=>({value:e,error:null}),nn=e=>({value:null,error:e});function pp(e){return e!==null&&typeof e=="object"&&!Array.isArray(e)}function Vl(e){return typeof e=="number"&&isFinite(e)}function hp(e){if(typeof e!="string")return!1;let t=e.split(".");if(t.length!==2)return!1;let[n,a]=t;return oT.has(n)||oT.has(a)?!1:(n==="data"||n==="state"||n==="computed"||n==="item")&&w8.test(a)}function Xm(e,t=[]){if(!pp(e))return t;if(typeof e.get=="string"){let a=e.get;return a.startsWith("computed.")&&t.push(a.slice(9)),t}let n=e.args;if(Array.isArray(n))for(let a of n)Xm(a,t);return t}function fp(e,t=0){if(t>S8)return"expression nested too deep";if(e===null||typeof e=="boolean")return null;if(typeof e=="number")return isFinite(e)?null:"non-finite literal";if(typeof e=="string")return e.length<=k8?null:"string too long";if(!pp(e))return"not an expression";if("get"in e)return hp(e.get)?null:"bad reference";let n=e.op;if(typeof n!="string"||!Object.hasOwn(Tu,n))return"unknown operator";let a=e.args;if(!Array.isArray(a)||a.length!==Tu[n])return"wrong arity";for(let r of a){let o=fp(r,t+1);if(o)return o}return null}function Ei(e,t,n){if(e===null)return at(null);if(typeof e=="boolean"||typeof e=="string")return at(e);if(typeof e=="number")return isFinite(e)?at(e):nn(lT);if(!pp(e))return nn(Ho);if("get"in e)return T8(e.get,t,n);let a=e.op;if(typeof a!="string"||!Object.hasOwn(Tu,a))return nn(v8);let r=e.args,o=Tu[a];if(!Array.isArray(r)||r.length!==o)return nn(Ho);let i=l=>Ei(r[l],t,n);switch(a){case"add":case"sub":case"mul":case"div":return N8(a,i(0),i(1));case"eq":return A8(i(0),i(1));case"lt":case"lte":return C8(a,i(0),i(1));case"and":case"or":return E8(a,i(0),i(1));case"not":{let l=i(0);return l.error?l:l.value===null?at(null):typeof l.value!="boolean"?nn(Ho):at(!l.value)}case"if":{let l=i(0);return l.error?l:l.value===null?at(null):typeof l.value!="boolean"?nn(Ho):i(l.value?1:2)}}}function T8(e,t,n){if(!hp(e))return nn(dp);let[a,r]=e.split(".");if(a==="computed"&&n){let l=n(r);if(l)return l}let o=a==="data"?t.data:a==="state"?t.state:a==="computed"?t.computed:t.item;if(!pp(o)||!Object.hasOwn(o,r))return nn(dp);let i=o[r];return i===void 0?nn(dp):at(i)}function N8(e,t,n){if(t.error)return t;if(n.error)return n;if(t.value===null||n.value===null)return at(null);if(!Vl(t.value)||!Vl(n.value))return nn(Ho);if(e==="div"&&n.value===0)return nn(y8);let a=e==="add"?t.value+n.value:e==="sub"?t.value-n.value:e==="mul"?t.value*n.value:t.value/n.value;return isFinite(a)?at(a):nn(lT)}function A8(e,t){return e.error?e:t.error?t:e.value===null||t.value===null?at(null):Vl(e.value)&&Vl(t.value)||typeof e.value=="string"&&typeof t.value=="string"||typeof e.value=="boolean"&&typeof t.value=="boolean"?at(e.value===t.value):iT(e.value)&&iT(t.value)?at(!1):at(null)}function C8(e,t,n){if(t.error)return t;if(n.error)return n;if(t.value===null||n.value===null)return at(null);let a=Vl(t.value)&&Vl(n.value),r=typeof t.value=="string"&&typeof n.value=="string";if(!a&&!r)return nn(Ho);let o=t.value,i=n.value;return at(e==="lt"?o<i:o<=i)}function E8(e,t,n){return t.error?t:t.value===null?at(null):typeof t.value!="boolean"?nn(Ho):e==="and"&&!t.value?at(!1):e==="or"&&t.value?at(!0):n.error?n:n.value===null?at(null):typeof n.value!="boolean"?nn(Ho):at(e==="and"?t.value&&n.value:t.value||n.value)}function iT(e){return e===null||typeof e=="number"||typeof e=="string"||typeof e=="boolean"}function sT(e,t){let n={},a={},r=new Set,o=i=>{if(!Object.hasOwn(e,i))return;if(Object.hasOwn(n,i))return{value:n[i],error:a[i]};if(r.has(i))return nn(dp);r.add(i);let l=Ei(e[i],{...t,computed:n},o);return r.delete(i),n[i]=l.value,a[i]=l.error,l};for(let i of Object.keys(e))o(i);return{values:n,errors:a}}var M8=200;function mp(e,t,n=0,a){let r=lu(e?.kind),o;if(r==="gauge")o=O8(e,t);else if(r==="box")o=z8(e,t);else if(r==="treemap")o=_8(e,t);else{let l=r==="scatter"||r==="waterfall";if(o=l?B8(e,r,t):R8(e),!o)return l?null:t.drop("chart needs x labels and at least one series");r==="bubble"&&L8(e,o),r==="bullet"&&uT(e,o)}if(!o)return null;let i=a?yS(e?.point_info,Hd(o),t.at("point_info"),n,a):void 0;return i?{type:"chart",spec:o,pointInfo:i}:{type:"chart",spec:o}}function bp(e,t){if(typeof e!="string")return;let n=e.trim();if(n)return n.length>t?`${Gb(n,t-1).trimEnd()}\u2026`:n}function R8(e){let t=Array.isArray(e.series)?e.series:[],n=lu(e.kind),a=typeof e.unit=="string"?e.unit:void 0,r=n==="range",o=t;if(r&&Array.isArray(e.points)){let u=t[0]&&typeof t[0]=="object"?t[0]:{};!Array.isArray(u.points)&&!Array.isArray(u.low)&&!Array.isArray(u.high)&&(o=[{...u,points:e.points},...t.slice(1)])}if(!o.length)return null;let i=Array.isArray(e.x)?e.x.map(String):[],l=o.filter(u=>u&&(Array.isArray(u.data)||r&&(Array.isArray(u.low)||Array.isArray(u.high)||Array.isArray(u.points)))).slice(0,Dd(n)).map((u,c)=>r?G8(u,i):$8(u,c,n,a));if(r&&!i.length&&l[0]?.span?.length){let u=o[0]?.points;i=l[0].span.map((c,p)=>{let d=Array.isArray(u)?u[p]:void 0,h=d&&typeof d=="object"?d.label??d.x:void 0;return h==null?`Point ${p+1}`:String(h)})}if(!i.length||!l.length||l.every(u=>u.data.every(c=>c===null)))return null;if(n==="pie"||n==="donut"){let u=qk(i,l[0].data);if(!u.x.length)return null;i=u.x,l=[{...l[0],data:u.data}]}let s=Kl(e,n,i,l,a);return(n==="pie"||n==="donut")&&H8(s,e,i),s}function B8(e,t,n){let a=Array.isArray(e.series)?e.series:[];if(Array.isArray(e.points)){let l=a[0]&&typeof a[0]=="object"?a[0]:{};Array.isArray(l.points)||(a=[{...l,points:e.points},...a.slice(1)])}if(!a.length)return n.drop(t==="scatter"?"scatter needs series with points":"waterfall needs series with points");let r=U(a,Dd(t),n,`${t} series`).map((l,s)=>t==="scatter"?U8(l,s,n):I8(l,n));if(t==="scatter")return su(r).length?Kl(e,t,[],r,e.unit):n.drop("scatter needs a point with a number on both scales");let o=r[0].points??[];if($d(o).every(l=>l===null))return n.drop("waterfall needs a point with a value or a total");let i=o.map((l,s)=>l.label??(l.total?`Total ${s+1}`:`Step ${s+1}`));return Kl(e,t,i,r,e.unit)}function O8(e,t){let n=Array.isArray(e.series)?e.series:[],a=n[0]&&typeof n[0]=="object"?n[0]:null,r=a&&Array.isArray(a.data)?a.data:null,o=r?r.map(l=>D(l)).find(l=>l!==null)??null:null;if(o===null)return t.drop("a gauge needs one number");let i=Kl(e,"gauge",[],[{data:[o]}],e.unit);return uT(e,i),i}function z8(e,t){let n=Array.isArray(e.series)?e.series:[],a=Array.isArray(e.x)?e.x.map(String):[],r=n.filter(o=>o&&Array.isArray(o.data)).map((o,i)=>({name:typeof o.name=="string"?o.name:void 0,data:o.data.map(l=>D(l)).filter(l=>l!==null),label:a[i]})).filter(o=>o.data.length).slice(0,Dd("box"));return r.length?Kl(e,"box",r.map((o,i)=>o.label??o.name??`Group ${i+1}`),r.map(o=>({name:o.name,data:o.data})),e.unit):t.drop("a box plot needs a group with numbers")}function _8(e,t){let n=Array.isArray(e.x)?e.x.map(String):[];if(!n.length)return t.drop("a treemap needs x labels");let r=(Array.isArray(e.series)?e.series:[]).find(c=>c&&Array.isArray(c.data)),o=n.map((c,p)=>D(r?.data?.[p])),i=Array.isArray(e.change)?n.map((c,p)=>D(e.change[p])):null;i&&!i.some(c=>c!==null)&&(i=null);let l=String(e.kind??"").toLowerCase().replace(/[\s_-]/g,"")==="heatmap";!i&&l&&o.some(c=>c!==null&&c<0)&&(i=o,o=null);let s;if(i&&!(o&&o.some(c=>c!==null&&c>0))&&(o=i.map(c=>c===null?null:Math.abs(c)),s="move"),!o||!o.some(c=>c!==null&&c>0))return t.drop("a treemap needs a positive size or a change");let u=Kl(e,"treemap",n,[{name:typeof r?.name=="string"?r.name:void 0,data:o}],e.unit);return i&&(u.change=i,u.changeUnit=typeof e.changeUnit=="string"?e.changeUnit:s&&typeof e.unit=="string"?e.unit:"%",s&&(u.sizeBy=s)),u}function L8(e,t){if(!Array.isArray(e.labels))return;let n=t.x.map((a,r)=>bp(e.labels[r],40)??"");n.some(Boolean)&&(t.labels=n)}function uT(e,t){for(let n of["min","max","target"]){let a=D(e[n]);a!==null&&(t[n]=a)}if(Array.isArray(e.bands)){let n=e.bands.map(a=>D(a)).filter(a=>a!==null);n.length&&(t.bands=n)}}function Kl(e,t,n,a,r){let o={type:t,title:typeof e.title=="string"?e.title:void 0,x:n,series:a,unit:typeof r=="string"?r:void 0,source:typeof e.source=="string"?e.source:void 0};typeof e.figure=="boolean"&&(o.figure=e.figure),e.tone==="change"&&(o.tone="change");let i=bp(e.caveat,120);if(i&&(o.caveat=i),t!=="pie"&&t!=="donut"){let l=bp(e.xLabel,40),s=bp(e.yLabel,40),u=fi(o);if(l&&u!=="hbar"&&(o.xLabel=l),s&&u!=="hbar"&&(o.yLabel=s),u==="hbar"){let c=l??s;c&&(o.xLabel=c)}}return e.stepped===!0&&(o.stepped=!0),typeof e.height=="number"&&isFinite(e.height)&&(o.height=Math.round(Math.min(480,Math.max(120,e.height)))),e.sortDesc===!0&&(t==="bar"||t==="hbar")&&D8(o),o}function D8(e){let t=e.series[0]?.data??[],n=e.x.map((a,r)=>r).sort((a,r)=>{let o=t[a]??null,i=t[r]??null;return o===null&&i===null?a-r:o===null?1:i===null?-1:i-o||a-r});e.x=n.map(a=>e.x[a]),e.series=e.series.map(a=>({...a,data:n.map(r=>a.data[r]??null)}))}function H8(e,t,n){let a=t.center;if(a&&typeof a=="object"){let i=typeof a.label=="string"?a.label.trim().slice(0,24):"",l=typeof a.value=="string"?a.value.trim().slice(0,12):typeof a.value=="number"&&isFinite(a.value)?String(a.value).slice(0,12):"";(i||l)&&(e.center={label:i,value:l})}if(!Number.isInteger(t.highlight)||!Array.isArray(t.x))return;let r=t.x[t.highlight];if(typeof r>"u")return;let o=n.indexOf(String(r));o<0||(e.highlight=o)}function $8(e,t,n,a){let r=typeof e.name=="string"?e.name:void 0,o=e.data.map(s=>{let u=D(s);return u!==null&&n==="histogram"&&u<0?null:u}),i=typeof e.unit=="string"?e.unit:void 0,l=Xk(n,t,i,e.axis,a);return{name:r,data:o,unit:i,right:l}}function U8(e,t,n){let a=Array.isArray(e?.points)?e.points:[],r=U(a,M8,n.at(`series.${t}`),"points").flatMap((o,i)=>{let l=j8(o,n.at(`series.${t}.points.${i}`));return l?[l]:[]});return{name:typeof e?.name=="string"?e.name:void 0,data:[],points:r}}function j8(e,t){let n=D(e?.x);return n===null?t.drop("a point needs a number on both scales"):_({x:n,y:D(e?.y),label:L(e?.label,40)})}function I8(e,t){let a=(Array.isArray(e?.points)?e.points:[]).flatMap((r,o)=>{let i=Y8(r,t.at(`points.${o}`));return i?[i]:[]});return{name:typeof e?.name=="string"?e.name:void 0,data:[],points:a}}function Y8(e,t){return!e||typeof e!="object"||Array.isArray(e)?t.drop("a point is an object with a label and a value"):_({label:L(e.label,40),value:D(e.value),total:e.total===!0?!0:void 0})}function G8(e,t){let n=Array.isArray(e.points)?e.points:null,a=n&&!Array.isArray(e.low)&&!Array.isArray(e.high),r=a?n.length:t.length,o=Array.isArray(e.low)?e.low:[],i=Array.isArray(e.high)?e.high:[],l=Array.isArray(e.now)?e.now:[],s=Array.from({length:r},(d,h)=>{let f=a&&n[h]&&typeof n[h]=="object"?n[h]:null,x=D(a?f?.low:o[h]),v=D(a?f?.high:i[h]),g=D(a?f?.now:l[h]);return x===null||v===null?{low:null,high:null,now:g}:x<=v?{low:x,high:v,now:g}:{low:v,high:x,now:g}}),u=s.map(d=>d.low!==null&&d.high!==null?(d.low+d.high)/2:d.now),c=typeof e.name=="string"?e.name:void 0,p=typeof e.unit=="string"?e.unit:void 0;return{name:c,data:u,unit:p,right:!1,span:s}}var X8=2,q8=60,V8=1e15;function cT(e){let t=D(e.value);t===null&&(t=L(e.value,40)??null);let n=typeof e.unit=="string"?e.unit:void 0,a="previous"in e,r=K8(e.change_unit,n,a),o=a?F8(e.previous,t,r):D(e.change);o!==null&&Math.abs(o)>=V8&&(o=null);let i={label:e.label,value:t,unit:n,change:o,change_unit:r};i.unit===void 0&&delete i.unit,i.change===null&&delete i.change,e.invert_tone===!0&&(i.invert_tone=!0);let l=Z8(e.trend);return l&&(i.trend=l),i}function K8(e,t,n){return e==="%"||e==="pt"?e:n&&t==="%"?"pt":"%"}function F8(e,t,n){let a=D(e);if(a===null||typeof t!="number")return null;let r=t-a;return n==="pt"?r:a===0?null:r/Math.abs(a)*100}function Z8(e){if(!Array.isArray(e))return;let t=e.slice(-q8).map(a=>D(a));return t.filter(a=>a!==null).length>=X8?t:void 0}function dT(e,t,n,a){if(!Array.isArray(e.items))return t.drop("kpis needs items");let r=[];return e.items.forEach((o,i)=>{if(!o||typeof o.label!="string"){t.at("items").at(i).drop("item has no label");return}r.push({...cT(o),...qe(o,t.at("items").at(i),n,a)})}),r.length?{type:"kpis",items:U(r,4,t,"items")}:t.drop("kpis has no item with a label")}function gp(e,t){let n=M([e.label,e.title],40);return n?{type:"stat",...cT({...e,label:n})}:t.drop("stat needs a label")}var Q8=["web","file","tool","derived"],pT=32,P8=/^(\d{4}-\d{2}-\d{2})/;function $o(e,t){if(typeof e!="string")return;let n=e.trim();return n?n.slice(0,t):void 0}function W8(e){let t=$o(e,500);return t&&/^https?:\/\/[^\s<>]+$/i.test(t)?t:void 0}function J8(e,t){let n=$o(e?.label,80);if(!n)return t.drop("source item needs a label"),null;let a=Q8.find(s=>s===e?.kind),r=P8.exec($o(e?.accessed,32)??"")?.[1],o={label:n},i=W8(e?.url),l=$o(e?.note,160);return i&&(o.url=i),a&&(o.kind=a),r&&(o.accessed=r),l&&(o.note=l),o}function xp(e,t){let n=$o(e.title,80);if(Array.isArray(e.items)){let s=e.items.map((u,c)=>J8(u,t.at("items").at(c))).filter(u=>u!==null).slice(0,pT);if(e.items.length>pT&&t.drop("source keeps 32 items"),s.length)return{type:"source",...n?{title:n}:{},items:s}}let a=[];if(Array.isArray(e.sources))for(let l of e.sources)l&&$o(l.name??l.title??l.label,80)&&a.push(l);let r=$o(e.text,500)??"";if(r||(r=a.map(l=>$o(l.name??l.title??l.label,80)).join(" \xB7 ")),!r)return t.drop("source needs text");let i=[e.url,...a.map(l=>l.url)].find(l=>typeof l=="string"&&/^https?:\/\/[^\s<>]+$/i.test(l.trim()));return{type:"source",text:r,...i?{url:String(i).trim().slice(0,500)}:{},...n?{title:n}:{}}}var Vm=8,Km=30,Fm=500,eR=["text","number","currency","percent","date","badge","link","bar","sources"],tR=["sum","avg","min","max","count"],bT=["accent","good","warn","neutral"];function Pn(e){return e!==null&&typeof e=="object"&&!Array.isArray(e)}function jr(e,t){if(typeof e!="string")return;let n=e.trim();return n?n.slice(0,t):void 0}function mT(e){let t=jr(e,500);return t&&/^https?:\/\/[^\s<>]+$/i.test(t)?t:void 0}function hT(e){if(!Array.isArray(e))return[];let t=[];for(let n of e.slice(0,4)){let a=Pn(n)?M([n.label,n.name,n.title],40):jr(n,40);if(!a)continue;let r={label:a},o=mT(Pn(n)?n.url:void 0);o&&(r.url=o),t.push(r)}return t}function nR(e,t){let n=Array.isArray(e)?e.slice(0,Vm):[],a=new Set,r=n.map((o,i)=>{if(!Pn(o))return{id:`c${i}`,label:jr(o,40)??`Column ${i+1}`,kind:"text"};let l=M([o.label,o.title,o.name],40)??`Column ${i+1}`,s=jr(o.id??o.key,40)?.replace(/[^A-Za-z0-9_-]+/g,"-").toLowerCase()??`c${i}`;a.has(s)&&(s=`${s}-${i}`),a.add(s);let u={id:s,label:l,kind:eR.find(f=>f===o.kind)??"text"},c=["left","right","center"].find(f=>f===o.align),p=bT.find(f=>f===o.tone),d=D(o.max),h=jr(o.unit,12);return c&&(u.align=c),p&&(u.tone=p),d!==null&&d>0&&(u.max=d),h&&(u.unit=h),u});return Array.isArray(e)&&e.length>Vm&&t.drop("table keeps 8 columns"),r}function aR(e,t){if(Pn(e)){let r=D(e.value??e.number),i={text:Ke([e.text,e.label,e.value],Fm)??""};r!==null&&(i.value=r);let l=mT(e.url??e.href);l&&(i.url=l);let s=bT.find(u=>u===e.tone);return s&&(i.tone=s),i.text||i.value!==void 0?i:null}if(t.kind==="sources")return null;if(typeof e=="number")return{text:String(e),value:e};let n=jr(e,1/0),a=n&&ko(n,Fm);if(!a)return null;if(t.kind==="number"||t.kind==="currency"||t.kind==="percent"||t.kind==="bar"){let r=Number(n.replace(/,/g,""));return isFinite(r)?{text:a,value:r}:null}return{text:a}}function rR(e){return e.replace(/[^A-Za-z0-9_-]+/g,"-").toLowerCase()}function oR(e,t){return e[t.id]!=null?t.id:e[t.label]!=null?t.label:Object.keys(e).find(n=>e[n]!=null&&rR(n)===t.id)}function iR(e,t,n){if(!Array.isArray(e))return[];let a=[];return e.slice(0,4).forEach((r,o)=>{let i=jr(Pn(r)?r.column??r.id:void 0,40),l=t.find(c=>c.id===i)??t[o];if(!l){n.drop("aggregate points to an unknown column");return}let s=tR.find(c=>c===(Pn(r)?r.op:void 0))??"sum",u=M([Pn(r)?r.label:void 0,l.label],20)??s;a.push({column:l.id,op:s,label:u})}),a}function lR(e,t,n,a,r){let o=Array.isArray(e.columns)&&e.columns.every(p=>Pn(p)&&jr(p.id,40));if(e.interactive===!0&&!o)return t.drop("interactive needs a column object with an id for every column");if(e.interactive===!0){let p=e.columns.map(d=>jr(d.id,40));if(new Set(p).size!==p.length)return t.drop("interactive needs a different id for every column")}let i=nR(e.columns,t.at("columns"));if(!i.length)return t.drop("table needs columns");let l=Array.isArray(e.rows)?e.rows:[],s=i.some(p=>p.id==="info"),u=[];if(l.slice(0,Km).forEach((p,d)=>{let h={},f=!1,x=hT(Pn(p)?p.sources??p.sourceIds:void 0);if(i.forEach((v,g)=>{let m=Pn(p)&&Pn(p.cells)?p.cells:p,b=Pn(m)?m:null,y=b?oR(b,v):void 0,w=b&&y!==void 0?b[y]:Array.isArray(m)?m[g]:void 0;if(v.kind==="sources"){x.push(...hT(Array.isArray(w)?w:w?[w]:[]));return}let k=aR(w,v);k&&(h[v.id]=k,f=!0)}),f||x.length){let v=r&&!s&&qe(p,t.at("rows").at(d),a,r);u.push({cells:h,sources:x,...v})}}),l.length>Km&&t.drop("table keeps 30 rows"),!u.length)return t.drop("table needs at least one row");let c=D(e.page);return _({type:"table",caption:n,structured:!0,columns:i,rows:u,filterable:e.filterable===!0,interactive:e.interactive===!0,path:e.interactive===!0?t.path:void 0,page:c!==null&&c>=1&&c<=10?Math.floor(c):1,aggregates:iR(e.aggregates,i,t.at("aggregates"))})}function yp(e,t,n=0,a){let r=M([e.caption,e.title],100);if(Array.isArray(e.columns)&&e.columns.some(Pn)||e.filterable===!0||e.page!==void 0||Array.isArray(e.aggregates))return lR(e,t,r,n,a);let i=te([e.rows,e.data])??[],l=qm(te([e.columns,e.headers,e.header])),s=i;if(!l.length){let d=i[0];Array.isArray(d)?(l=qm(d),s=i.slice(1)):d&&typeof d=="object"&&(l=qm(Object.keys(d)))}if(!l.length)return t.drop("table needs columns");l=U(l,Vm,t.at("columns"),"columns");let u=[];s.forEach((d,h)=>{let f=sR(d,l,t.at("rows").at(h));f&&u.push(f)}),u.length||t.drop("table has no rows");let c=U(u,Km,t.at("rows"),"rows"),p=cR(e.highlight,l,c,t.at("highlight"));return _({type:"table",columns:l,rows:c,highlight:p,caption:r})}function qm(e){return e?e.map(t=>t&&typeof t=="object"?M([t.label,t.name,t.title],40)??"":ar(t,40)??""):[]}function sR(e,t,n){let a;if(Array.isArray(e))a=e;else if(e&&typeof e=="object")a=uR(e,t);else return n.drop("row is not a list of cells");if(a.length>t.length)return n.drop(`row has ${a.length} cells, table has ${t.length} columns`);let r=a.map(gT);for(;r.length<t.length;)r.push("");return r}function uR(e,t){let n=new Map(Object.entries(e).map(([a,r])=>[a.toLowerCase(),r]));return t.map(a=>n.get(a.toLowerCase()))}function gT(e){if(e===null)return"\u2013";if(e===!0)return"Yes";if(e===!1)return"No";let t=ar(e,1/0);return t===void 0?"":ko(t,Fm)}function cR(e,t,n,a){if(e==null)return;let r;if(D(e)!==null)r={row:e};else if(typeof e=="string")r=dR(e,t,n);else if(typeof e=="object"){D(e.row)!==null&&(r={row:e.row});let i=D(e.column)??D(e.col);!r&&i!==null&&(r={column:i})}if(!r){a.drop("highlight should be {row: n} or {column: n}");return}if(!("row"in r?fT(r.row,n.length):fT(r.column,t.length))){a.drop("highlight is outside the table");return}return r}function dR(e,t,n){let a=gT(e).toLowerCase(),r=a?n.findIndex(l=>l[0].toLowerCase()===a):-1;if(r>=0)return{row:r};let o=L(e)?.toLowerCase(),i=t.findIndex(l=>l.toLowerCase()===o);if(i>=0)return{column:i}}function fT(e,t){return Number.isInteger(e)&&e>=0&&e<t}var xT=1,yT=16,vT=32,wT=200,kT=8,vp=100,ST=8,wp=/^[A-Za-z][A-Za-z0-9_-]{0,63}$/,Pm=new Set(["__proto__","prototype","constructor"]),pR=new Set(["fetch","tool","tools","include"]),Uo=Symbol("invalid expression"),hR=["xs","sm","md","lg"],fR=["muted","good","warn","bad","info"],bR=["number","slider","select","checkbox","text"],mR=["stat","bar","chart","table","source"];function an(e){return e!==null&&typeof e=="object"&&!Array.isArray(e)}function Wm(e){return typeof e=="string"&&wp.test(e)?e:void 0}function gR(e){return hR.includes(e)?e:void 0}function Jm(e){return fR.includes(e)?e:void 0}function TT(e,t){if(!an(e))return t.drop("widget must be an object");if(e.version!==xT)return t.drop("widget version must be 1");let n=Wm(e.id);if(!n)return t.drop("widget needs an id");let a=M([e.title],120);if(!a)return t.drop("widget needs a title");let r=xR(e.data,t.at("data"));if(!r)return null;let o=yR(e.state,t.at("state"));if(!o)return null;let i=kR(e.computed,t.at("computed"));if(!i)return null;if(!Array.isArray(e.view))return t.drop("widget needs a view list");let l={data:r,state:o,seen:new Set,budget:{used:0},depth:1,inRepeat:!1},s=Fl(e.view,t.at("view"),l);return{type:"widget",version:xT,id:n,title:a,data:r,state:o,computed:i,view:s}}function xR(e,t){if(e==null)return{};if(!an(e))return t.drop("widget data must be an object");let n=Zm(e,0);return n?t.drop(n):e}function Zm(e,t){if(t>12)return"widget data is nested too deep";if(Array.isArray(e)){for(let n of e){let a=Zm(n,t+1);if(a)return a}return null}if(!an(e))return null;if(e.type==="include")return"widget data can't carry an include block";for(let[n,a]of Object.entries(e)){if(pR.has(n))return`widget data can't carry "${n}"`;let r=Zm(a,t+1);if(r)return r}return null}function yR(e,t){if(e==null)return{};if(!an(e))return t.drop("widget state must be an object");let n=Object.keys(e);if(n.length>yT)return t.drop(`widget state keeps ${yT} entries`);let a={};for(let r of n){if(!wp.test(r)||Pm.has(r))return t.at(r).drop("state name must be a letter, then letters, digits, _ or -");let o=vR(e[r],t.at(r));if(!o)return null;a[r]=o}return a}function vR(e,t){if(!an(e))return t.drop("a state entry must be an object");let n=M([e.label],40);if(!n)return t.drop("a state entry needs a label");if(e.type==="number"){let a=D(e.initial),r=D(e.min),o=D(e.max),i=D(e.step);return a===null||r===null||o===null||i===null?t.drop("a number needs finite initial, min, max and step"):r>o?t.drop("a number's min is above its max"):a<r||a>o?t.drop("a number's initial is outside min and max"):i<=0?t.drop("a number's step must be above zero"):{type:"number",label:n,initial:a,min:r,max:o,step:i}}if(e.type==="string"){if(typeof e.initial!="string")return t.drop("a string's initial must be text");let a=D(e.maxLength);if(a===null||a<1||!Number.isInteger(a))return t.drop("a string needs a whole maxLength above zero");if(e.initial.length>a)return t.drop("a string's initial is longer than maxLength");let r={type:"string",label:n,initial:e.initial,maxLength:a},o=wR(e.options,a,t);if(o){if(!o.includes(e.initial))return t.drop("a string's initial must be one of the options");r.options=o}return r}return e.type==="boolean"?typeof e.initial!="boolean"?t.drop("a boolean's initial must be true or false"):{type:"boolean",label:n,initial:e.initial}:t.drop('a state entry type must be "number", "string" or "boolean"')}function wR(e,t,n){if(e===void 0)return;if(!Array.isArray(e)){n.drop("options must be a list of text");return}let a=[];for(let r of e){let o=L(r,t);if(o===void 0){n.drop("an option must be text within maxLength");continue}a.includes(o)||a.push(o)}return a.length>24&&n.drop("options keeps 24 entries"),a.slice(0,24)}function kR(e,t){if(e==null)return{};if(!an(e))return t.drop("widget computed must be an object");let n=Object.keys(e);if(n.length>vT)return t.drop(`widget computed keeps ${vT} entries`);let a={};for(let o of n){if(!wp.test(o)||Pm.has(o))return t.at(o).drop("computed name must be a letter, then letters, digits, _ or -");let i=fp(e[o]);if(i)return t.at(o).drop(`computed "${o}": ${i}`);a[o]=e[o]}let r=SR(a);return r?t.drop(`computed has a cycle through "${r}"`):a}function SR(e){let t=new Map,n=a=>{if(t.get(a)==="done")return null;if(t.get(a)==="open")return a;t.set(a,"open");for(let r of Xm(e[a])){if(!Object.hasOwn(e,r))continue;let o=n(r);if(o)return o}return t.set(a,"done"),null};for(let a of Object.keys(e)){let r=n(a);if(r)return r}return null}function Fl(e,t,n){let a=[];return e.forEach((r,o)=>{let i=TR(r,t.at(o),n);i&&a.push(i)}),a}function TR(e,t,n){if(!an(e))return t.drop("an element must be an object");if(n.depth>kT)return t.drop(`widget elements nest ${kT} deep`);if(n.budget.used>=wT)return t.drop(`widget keeps ${wT} elements`);let a=Wm(e.id);if(!a)return t.drop("an element needs an id (a letter, then letters, digits, _ or -)");if(n.seen.has(a))return t.drop(`element id "${a}" is used twice`);switch(n.seen.add(a),n.budget.used+=1,e.kind){case"stack":case"row":case"grid":case"surface":return NR(e,t,n,a);case"text":return AR(e,t,a);case"number":return CR(e,t,a);case"badge":return ER(e,t,a);case"divider":return{kind:"divider",id:a};case"image":return MR(e,t,a);case"link":return RR(e,t,a);case"input":return BR(e,t,n,a);case"button":return OR(e,t,n,a);case"when":return LR(e,t,n,a);case"repeat":return DR(e,t,n,a);case"block":return HR(e,t,a);default:return t.drop(`unknown element kind "${String(e.kind)}"`)}}function NR(e,t,n,a){if(!Array.isArray(e.children))return t.drop(`${e.kind} needs a children list`);let r=Fl(e.children,t.at("children"),{...n,depth:n.depth+1}),o={id:a,gap:gR(e.gap),children:r};if(e.kind==="grid"){let i=D(e.columns)??2;return!Number.isInteger(i)||i<1||i>4?t.drop("a grid has 1 to 4 columns"):{kind:"grid",...o,columns:i}}return{kind:e.kind,...o}}function AR(e,t,n){let a=L(e.text,600),r=Mi(e.expr);return r===Uo?t.drop("text expression is malformed"):a===void 0&&r===void 0?t.drop("text needs text or an expression"):tg({kind:"text",id:n,text:a,expr:r,tone:Jm(e.tone)})}function CR(e,t,n){let a=Mi(e.expr);return a===Uo?t.drop("number expression is malformed"):a===void 0?t.drop("number needs an expression"):tg({kind:"number",id:n,expr:a,label:L(e.label,40),unit:L(e.unit,12),tone:Jm(e.tone)})}function ER(e,t,n){let a=L(e.text,40),r=Mi(e.expr);return r===Uo?t.drop("badge expression is malformed"):a===void 0&&r===void 0?t.drop("badge needs text or an expression"):tg({kind:"badge",id:n,text:a,expr:r,tone:Jm(e.tone)})}function MR(e,t,n){let a=we(e.url);if(!a)return t.drop("image needs a literal https url");let r=L(e.alt,200);return r?{kind:"image",id:n,url:a,alt:r}:t.drop("image needs alt text")}function RR(e,t,n){let a=we(e.url);if(!a)return t.drop("link needs a literal https url");let r=L(e.text,80);return r?{kind:"link",id:n,text:r,url:a}:t.drop("link needs text")}function BR(e,t,n,a){let r=bR.includes(e.control)?e.control:null;if(!r)return t.drop("input control must be number, slider, select, checkbox or text");let o=eg(e.state);if(!o||!Object.hasOwn(n.state,o))return t.drop("input needs a declared state name");let i=n.state[o],l=r==="number"||r==="slider"?"number":r==="checkbox"?"boolean":"string";if(i.type!==l)return t.drop(`a ${r} input needs a ${l} state entry`);if(r==="select"&&(!("options"in i)||!i.options?.length))return t.drop("a select input needs options on its state entry");if(r==="text"&&"options"in i&&i.options?.length)return t.drop("a text input can't change a state with options");let s=L(e.label,40);return s?{kind:"input",id:a,control:r,state:o,label:s}:t.drop("input needs a visible label")}function OR(e,t,n,a){let r=L(e.label,60);if(!r)return t.drop("button needs a label");let o=zR(e.action,t.at("action"),n);return o?{kind:"button",id:a,label:r,action:o}:null}function zR(e,t,n){if(!an(e))return t.drop("button needs an action");if(e.op==="reset")return{op:"reset"};if(e.op==="set"){let a=eg(e.state);if(!a||!Object.hasOwn(n.state,a))return t.drop("set needs a declared state name");let r=Mi(e.value);return r===Uo?t.drop("set value expression is malformed"):r===void 0?t.drop("set needs a value expression"):{op:"set",state:a,value:r}}if(e.op==="fill"){let a=L(e.message,300);if(!a)return t.drop("fill needs a message");if(ze(a))return t.drop("a fill message can't start with / @ or ! or carry @-references");let r=_R(e.fields,n,t);return r?{op:"fill",message:a,fields:r}:null}return t.drop("a button action must be set, reset or fill")}function _R(e,t,n){if(e===void 0)return[];if(!Array.isArray(e))return n.drop("fill fields must be a list of state names");let a=[];for(let r of e){let o=eg(r);if(!o||!Object.hasOwn(t.state,o))return n.drop("fill fields must name declared state entries");a.includes(o)||a.push(o)}return a.length>ST?n.drop(`fill keeps ${ST} fields`):a}function LR(e,t,n,a){let r=Mi(e.test);if(r===Uo)return t.drop("when test expression is malformed");if(r===void 0)return t.drop("when needs a test expression");if(!Array.isArray(e.then))return t.drop("when needs a then list");if(e.else!==void 0&&!Array.isArray(e.else))return t.drop("else must be a list");let o={...n,depth:n.depth+1};return{kind:"when",id:a,test:r,then:Fl(e.then,t.at("then"),o),else:Array.isArray(e.else)?Fl(e.else,t.at("else"),o):[]}}function DR(e,t,n,a){if(n.inRepeat)return t.drop("a repeat cannot nest inside another repeat");let r=Mi(e.items);if(r===Uo)return t.drop("repeat items expression is malformed");let o=r===void 0?"":r.get;if(!hp(o)||!o.startsWith("data."))return t.drop("repeat items must reference a data list");let i=n.data[o.slice(5)];if(!Array.isArray(i))return t.drop("repeat items must reference a data list");let l=Wm(e.key);if(!l)return t.drop("repeat needs a key field name");if(!Array.isArray(e.template)||!e.template.length)return t.drop("repeat needs a template list");if(e.empty!==void 0&&!Array.isArray(e.empty))return t.drop("repeat empty must be a list");i.length>vp&&t.drop(`repeat keeps the first ${vp} items`);let s=i.slice(0,vp);if(s.length&&!IR({key:l},s))return t.drop(`repeat needs a unique "${l}" on every item`);let u={...n,depth:n.depth+1,inRepeat:!0};return{kind:"repeat",id:a,items:r,key:l,template:Fl(e.template,t.at("template"),u),empty:Array.isArray(e.empty)?Fl(e.empty,t.at("empty"),u):[]}}function NT(e,t){let n=t.items.get,a=e.data[n.slice(5)];return Array.isArray(a)?a.slice(0,vp):[]}function HR(e,t,n){if(!an(e.spec))return t.drop("block needs a spec object");let a=e.spec.type;if(a==="include"||a==="widget")return t.drop(`widget can't embed ${a}`);if(!mR.includes(a))return t.drop("widget can embed stat, bar, chart, table or source");let r=a,o=$R(e.bindings,r,e.spec,t.at("bindings"));if(o===null)return null;let i=CT(e.spec);for(let l of Object.keys(o))Qm(i,l.split("/").slice(1),UR(r));return ng(r,i)?{kind:"block",id:n,spec:e.spec,bindings:o}:t.drop(`embedded ${r} doesn't read`)}function $R(e,t,n,a){if(e===void 0)return{};if(!an(e))return a.drop("bindings must be an object of pointer \u2192 expression");let r={};for(let[o,i]of Object.entries(e)){let l=jR(o,t);if(!l){a.drop(`binding "${o}" is not allowed on ${t}`);continue}let s=Mi(i);if(s===Uo){a.drop(`binding "${o}" is not a valid expression`);continue}if(s===void 0){a.drop(`binding "${o}" needs an expression`);continue}if(!l.exists(n)){a.drop(`binding "${o}" points outside the ${t}`);continue}r[o]=s}return r}function UR(e){return e==="bar"||e==="stat"||e==="chart"?0:" "}function jR(e,t){if(t==="stat")return e==="/value"?{exists:()=>!0}:null;if(t==="bar")return e==="/value"||e==="/max"?{exists:()=>!0}:null;if(t==="chart"){let n=/^\/series\/(\d+)\/data\/(\d+)$/.exec(e);if(!n)return null;let a=Number(n[1]),r=Number(n[2]);return{exists:o=>{let i=o.series;if(!Array.isArray(i)||!an(i[a]))return!1;let l=i[a].data;return Array.isArray(l)&&r<l.length}}}if(t==="table"){let n=/^\/rows\/(\d+)\/(\d+|[A-Za-z0-9_-]+)$/.exec(e);if(!n)return null;let a=Number(n[1]),r=n[2];return{exists:o=>{let i=o.rows;if(!Array.isArray(i))return!1;let l=i[a];return Array.isArray(l)?Number(r)<l.length:an(l)}}}return null}function Mi(e){if(e!==void 0)return fp(e)===null?e:Uo}function eg(e){let t=typeof e=="string"?e.trim():"",n=t.startsWith("state.")?t.slice(6):t;return wp.test(n)&&!Pm.has(n)?n:void 0}function tg(e){return Object.fromEntries(Object.entries(e).filter(([,t])=>t!==void 0))}function AT(e,t,n,a){let r=CT(e),o=[];for(let[i,l]of Object.entries(t)){let s=Ei(l,n,a),u=i.split("/").slice(1);if(s.error){o.push(`${i}: ${s.error}`),u[0]!=="max"&&Qm(r,u,null);continue}let c=Qm(r,u,s.value);c&&o.push(`${i}: ${c}`)}return{spec:r,errors:o}}function Qm(e,t,n){let a=t[0];if(a==="value"||a==="max")return n===null?a!=="value"?"max needs a number":(e[a]=null,null):typeof n!="number"||!isFinite(n)?"not a finite number":a==="max"&&n<=0?"max must be above zero":(e[a]=n,null);if(a==="series"&&t.length===4){if(n!==null&&(typeof n!="number"||!isFinite(n)))return"a chart point must be a number or null";let r=e.series;if(!Array.isArray(r))return"the chart has no series";let o=r[Number(t[1])];return!an(o)||!Array.isArray(o.data)?"the chart point is outside the series":(o.data[Number(t[3])]=n,null)}if(a==="rows"&&t.length===3){if(!(n===null||typeof n=="string"||typeof n=="number"||typeof n=="boolean"))return"not a table cell";let o=e.rows;if(!Array.isArray(o))return"the table has no rows";let i=o[Number(t[1])];if(Array.isArray(i))return i[Number(t[2])]=n,null;if(an(i)){let l=an(i.cells)?i.cells:i;return l[t[2]]=n,null}return"the table row is outside the table"}return"not an allowed binding target"}function CT(e){return JSON.parse(JSON.stringify(e))}function ng(e,t){let n=new Ll;switch(e){case"stat":return gp(t,n);case"bar":return Bd(t,n);case"chart":return mp(t,n);case"table":return yp(t,n);case"source":return xp(t,n)}}function ag(e,t){if(!an(t))return null;let n=t[e.key];return typeof n=="string"&&n?n:typeof n=="number"&&isFinite(n)?String(n):null}function IR(e,t){let n=new Set;for(let a of t){let r=ag(e,a);if(r===null||n.has(r))return!1;n.add(r)}return!0}function Nu(e,t){let n=e.min+Math.round((t-e.min)/e.step)*e.step;return Math.min(e.max,Math.max(e.min,n))}function rg(e){return Object.fromEntries(Object.entries(e).map(([t,n])=>[t,n.type==="number"?Nu(n,n.initial):n.initial]))}var q=S(N(),1);function ET({block:e}){return(0,q.jsx)(YR,{block:e},e.id)}function YR({block:e}){let{fill:t}=(0,wa.useContext)(ue),{chatActions:n}=(0,wa.useContext)(J),a=Yt(),r=`hb-widget-${(0,wa.useId)().replace(/[^A-Za-z0-9_-]/g,"")}`,[o,i]=(0,wa.useState)(()=>rg(e.state)),l=(0,wa.useMemo)(()=>sT(e.computed,{data:e.data,state:o}),[e,o]),s=c=>Object.hasOwn(e.computed,c)?{value:l.values[c],error:l.errors[c]??null}:void 0,u={block:e,remoteImages:a,chatActions:n,values:o,computed:l.values,uid:r,resolve:s,set:(c,p)=>i(d=>({...d,[c]:p})),reset:()=>i(rg(e.state)),fill:t};return(0,q.jsx)("div",{className:"hb-widget",role:"group","aria-label":e.title,children:Zl(e.view,u,null,[])})}function Zl(e,t,n,a){return e.map(r=>(0,q.jsx)(wa.Fragment,{children:GR(r,t,n,a)},`${a.join("/")}/${r.id}`))}function GR(e,t,n,a){let r={data:t.block.data,state:t.values,computed:t.computed,item:n},o=l=>Ei(l??null,r,t.resolve),i=[...a,e.id];switch(e.kind){case"stack":case"row":case"surface":return(0,q.jsx)("div",{className:`hb-widget-${e.kind} hb-widget-gap-${e.gap??"md"}`,children:Zl(e.children,t,n,i)});case"grid":return(0,q.jsx)("div",{className:`hb-widget-grid hb-widget-grid-${e.columns} hb-widget-gap-${e.gap??"md"}`,children:Zl(e.children,t,n,i)});case"text":{let l=e.text!==void 0?{value:e.text,error:null}:o(e.expr);return(0,q.jsxs)("div",{className:`hb-widget-text hb-widget-tone-${e.tone??"plain"}`,children:[(0,q.jsx)(Z,{text:kp(l.value)}),l.error&&(0,q.jsxs)("span",{className:"hb-widget-note",role:"note",children:[" ",l.error]})]})}case"number":{let l=o(e.expr);return(0,q.jsxs)("div",{className:`hb-widget-figure hb-widget-tone-${e.tone??"plain"}`,children:[e.label&&(0,q.jsx)("div",{className:"hb-widget-figure-label",children:e.label}),(0,q.jsx)("div",{className:"hb-widget-figure-value",children:l.error?"unavailable":typeof l.value=="number"?La(l.value,e.unit):kp(l.value)}),l.error&&(0,q.jsx)("div",{className:"hb-widget-note",role:"note",children:l.error})]})}case"badge":{let l=e.text!==void 0?{value:e.text,error:null}:o(e.expr);return(0,q.jsxs)("div",{className:"hb-widget-badge",children:[(0,q.jsx)("span",{className:`hb-chip ${FR(e.tone)}`,children:kp(l.value)}),l.error&&(0,q.jsxs)("span",{className:"hb-widget-note",role:"note",children:[" ",l.error]})]})}case"divider":return(0,q.jsx)("div",{className:"hb-divider",role:"separator"});case"image":return t.remoteImages?(0,q.jsx)("figure",{className:"hb-image",children:(0,q.jsx)("img",{src:e.url,alt:e.alt,loading:"lazy",referrerPolicy:"no-referrer"})}):(0,q.jsxs)("div",{className:"hb-widget-note",role:"note",children:[e.alt," (image unavailable)"]});case"link":return(0,q.jsx)(Md,{type:"link",text:e.text,url:e.url});case"input":return XR(e.state,e.control,e.label,t,i);case"button":return(0,q.jsx)("div",{className:"hb-widget-button",children:(0,q.jsx)("button",{type:"button",className:"hb-pill",disabled:e.action.op==="fill"&&!t.chatActions,onClick:()=>VR(e.action,t,n,r),children:e.label})});case"when":{let l=o(e.test),s=l.value===!0?e.then:l.value===!1?e.else:[];return(0,q.jsxs)(q.Fragment,{children:[Zl(s,t,n,i),l.error&&(0,q.jsx)("div",{className:"hb-widget-note",role:"note",children:l.error})]})}case"repeat":{let l=NT(t.block,e);return l.length?(0,q.jsx)("div",{className:"hb-widget-repeat",children:l.map((s,u)=>{let c=ag(e,s)??String(u),p=s!==null&&typeof s=="object"&&!Array.isArray(s)?s:null;return(0,q.jsx)(wa.Fragment,{children:Zl(e.template,t,p,[...i,c])},c)})}):(0,q.jsx)(q.Fragment,{children:Zl(e.empty,t,n,i)})}case"block":return(0,q.jsx)(ZR,{spec:e.spec,bindings:e.bindings,scope:r,resolve:t.resolve})}}function XR(e,t,n,a,r){let o=a.block.state[e],i=`${a.uid}-${r.join("-")}`,l=a.values[e];if(!o)return null;if(t==="checkbox"&&o.type==="boolean")return(0,q.jsxs)("label",{className:"hb-widget-field hb-widget-check",htmlFor:i,children:[(0,q.jsx)("input",{id:i,type:"checkbox",checked:l===!0,onChange:s=>a.set(e,s.target.checked)}),(0,q.jsx)("span",{className:"hb-widget-label",children:n})]});if(o.type==="number"&&(t==="number"||t==="slider")){let s=Nu(o,typeof l=="number"?l:o.initial);return(0,q.jsxs)("label",{className:"hb-widget-field",htmlFor:i,children:[(0,q.jsxs)("span",{className:"hb-widget-field-head",children:[(0,q.jsx)("span",{className:"hb-widget-label",children:n}),(0,q.jsx)("span",{className:"hb-widget-value",children:dt(s)})]}),(0,q.jsx)("input",{id:i,className:t==="slider"?"hb-range":"hb-input",type:t==="slider"?"range":"number",min:o.min,max:o.max,step:o.step,value:s,onChange:u=>{let c=Number(u.target.value);u.target.value!==""&&isFinite(c)&&a.set(e,Nu(o,c))}})]})}return o.type==="string"&&t==="select"?(0,q.jsxs)("label",{className:"hb-widget-field",htmlFor:i,children:[(0,q.jsx)("span",{className:"hb-widget-label",children:n}),(0,q.jsx)("select",{id:i,className:"hb-input",value:typeof l=="string"?l:o.initial,onChange:s=>a.set(e,s.target.value),children:(o.options??[]).map(s=>(0,q.jsx)("option",{value:s,children:s},s))})]}):o.type==="string"?(0,q.jsxs)("label",{className:"hb-widget-field",htmlFor:i,children:[(0,q.jsx)("span",{className:"hb-widget-label",children:n}),(0,q.jsx)("input",{id:i,className:"hb-input",type:"text",maxLength:o.maxLength,value:typeof l=="string"?l:o.initial,onChange:s=>a.set(e,s.target.value.slice(0,o.maxLength))})]}):null}function qR(e,t){if(e.type==="number")return typeof t=="number"&&isFinite(t)?Nu(e,t):null;if(e.type==="boolean")return typeof t=="boolean"?t:null;if(typeof t!="string")return null;let n=t.slice(0,e.maxLength);return e.options&&!e.options.includes(n)?null:n}function VR(e,t,n,a){if(e.op==="reset"){t.reset();return}if(e.op==="fill"){t.chatActions&&t.fill(KR(e,t));return}let r=t.block.state[e.state];if(!r)return;let o=Ei(e.value,{...a,item:n},t.resolve);if(o.error||o.value===null)return;let i=qR(r,o.value);i!==null&&t.set(e.state,i)}function KR(e,t){let n=e.fields.map(a=>`${t.block.state[a]?.label??a}: ${kp(t.values[a])}`);return n.length?`${e.message}

${n.join(`
`)}`:e.message}function kp(e){return typeof e=="number"?dt(e):typeof e=="string"?e:typeof e=="boolean"?e?"true":"false":"unknown"}function FR(e){return e==="good"?"hb-chip-good":e==="warn"?"hb-chip-warn":e==="bad"?"hb-widget-chip-bad":e==="info"?"hb-chip-soft":"hb-chip-plain"}function ZR({spec:e,bindings:t,scope:n,resolve:a}){let{spec:r,errors:o}=AT(e,t,n,a),i=ng(e.type,r);return(0,q.jsxs)(q.Fragment,{children:[i&&QR(i),o.map(l=>(0,q.jsx)("div",{className:"hb-widget-note",role:"note",children:l},l))]})}function QR(e){switch(e.type){case"stat":return(0,q.jsx)(Xl,{item:e});case"bar":return(0,q.jsx)(Rd,{...e});case"chart":return(0,q.jsx)(Yl,{spec:e.spec});case"table":return(0,q.jsx)(cp,{...e});case"source":return(0,q.jsx)(ql,{...e})}}var PR={info:"info",note:"info",neutral:"info",tip:"tip",success:"tip",good:"tip",idea:"tip",warn:"warn",warning:"warn",caution:"warn",danger:"warn",alert:"warn",error:"warn"};function MT(e,t){let n=M([e.tone,e.variant],20)?.toLowerCase()??"info",a=PR[n]??"info",r=M([e.title],80),o=Ke([e.text,e.body,e.message,e.content],400);return!o&&r&&(o=r,r=void 0),o?_({type:"callout",tone:a,title:r,text:o}):t.drop("callout needs text")}var og=S(j(),1);var G=S(N(),1),WR={active:"good",done:"good",parked:"warn",archived:"neutral"},JR={good:"var(--hb-good)",warn:"var(--hb-warn)",bad:"var(--hb-warn)",neutral:"var(--hb-accent)"};function OT(e){return e===2||e==="auto"}function zT({items:e,columns:t,shelves:n}){let a=t===1?1:t===2?2:t===3?3:"auto";return n&&n.length?(0,G.jsx)("div",{className:"hb-cards-shelves",children:n.map((r,o)=>(0,G.jsx)(eB,{shelf:r,layout:a,path:`shelves.${o}.items`},o))}):(0,G.jsx)(_T,{cards:e??[],layout:a,path:"items"})}function _T({cards:e,layout:t,path:n}){let a=OT(t)&&e.some(o=>o.span===2),r=(0,G.jsx)("div",{className:a?`hb-cards hb-cards-${t} hb-cards-hero`:`hb-cards hb-cards-${t}`,children:e.map((o,i)=>(0,G.jsx)(tB,{card:o,layout:t,id:`${n}.${i}`},i))});return t===3||a?(0,G.jsx)("div",{className:"hb-cards-frame",children:r}):r}function eB({shelf:e,layout:t,path:n}){return(0,G.jsxs)("section",{className:"hb-card-shelf","aria-label":e.label,children:[(0,G.jsx)("h4",{className:"hb-card-shelf-label",children:e.label}),(0,G.jsx)(_T,{cards:e.items,layout:t,path:n})]})}function tB({card:e,layout:t,id:n}){let{send:a}=(0,og.useContext)(ue),{chatActions:r,externalResources:o}=(0,og.useContext)(J),i=Xe({info:e.info,title:e.infoTitle??e.title,id:n}),l=i.has?f=>{f.target.closest("a, button")||i.open()}:void 0,s=e.ring||e.metrics&&e.metrics.length,u=e.action,c=e.secondary,d=["hb-card",e.span===2&&OT(t)?"hb-card-wide":"",i.has?"hb-card-open":""].filter(Boolean).join(" "),h=(0,G.jsxs)("article",{className:d,"aria-label":cB(e),onClick:l,children:[(0,G.jsxs)("header",{className:"hb-card-head",children:[(0,G.jsx)("div",{className:"hb-card-titles",children:(0,G.jsx)("h3",{className:"hb-card-title",children:e.title})}),e.status&&(0,G.jsx)("span",{className:`hb-card-chip hb-tone-${WR[e.status]??"neutral"}`,children:e.status}),e.tags&&e.tags.length>0&&(0,G.jsx)("ul",{className:"hb-card-tags","aria-label":"tags",children:e.tags.map((f,x)=>(0,G.jsx)("li",{className:"hb-card-tag",children:f},x))}),i.mark]}),s&&(0,G.jsxs)("div",{className:"hb-card-band",children:[e.ring&&(0,G.jsx)(iB,{ring:e.ring}),e.metrics&&e.metrics.length>0&&(0,G.jsx)("dl",{className:"hb-card-metrics",children:e.metrics.map((f,x)=>(0,G.jsxs)("div",{className:"hb-card-metric",children:[(0,G.jsx)("dt",{children:f.label}),(0,G.jsxs)("dd",{className:lg(f.value)?"hb-tone-neutral":`hb-tone-${f.tone??"neutral"}`,children:[(0,G.jsx)("span",{className:"hb-card-value",children:f.value}),f.trend&&f.trend.length>1&&(0,G.jsx)(sB,{values:f.trend})]})]},x))})]}),(0,G.jsx)(nB,{card:e}),(0,G.jsx)(rB,{card:e}),(e.freshness||e.stale||u||c)&&(0,G.jsxs)("footer",{className:"hb-card-foot",children:[(0,G.jsx)("span",{className:e.stale?"hb-card-fresh hb-card-fresh-dim":"hb-card-fresh",children:e.freshness??""}),e.stale&&(0,G.jsx)("span",{className:"hb-card-stale",children:"stale"}),(u||c)&&(0,G.jsxs)("span",{className:"hb-card-acts",children:[u&&(u.run?(0,G.jsx)("button",{type:"button",className:"hb-card-action",disabled:!r,title:r?void 0:"No chat here.",onClick:r?()=>a(u.run):void 0,children:u.label}):u.url?o?(0,G.jsx)("a",{className:"hb-card-action",href:u.url,target:"_blank",rel:"noreferrer",children:u.label}):(0,G.jsx)("button",{type:"button",className:"hb-card-action",disabled:!0,title:"External links unavailable here.",children:u.label}):null),c&&(c.run?(0,G.jsx)("button",{type:"button",className:"hb-card-secondary",disabled:!r,title:r?void 0:"No chat here.",onClick:r?()=>a(c.run):void 0,children:c.label}):c.url?o?(0,G.jsx)("a",{className:"hb-card-secondary",href:c.url,target:"_blank",rel:"noreferrer",children:c.label}):(0,G.jsx)("button",{type:"button",className:"hb-card-secondary",disabled:!0,title:"External links unavailable here.",children:c.label}):null)]})]})]});return i.has?(0,G.jsxs)(G.Fragment,{children:[h,(0,G.jsx)(ga,{peek:i.peek})]}):h}function nB({card:e}){let n=[["owner",e.owner],["milestone",e.milestone],["trend",e.trend],["budget",e.budget],["ARR",e.arr]].filter(([,a])=>a);return n.length?(0,G.jsx)("dl",{className:"hb-card-facts",children:n.map(([a,r])=>(0,G.jsxs)("div",{children:[(0,G.jsx)("dt",{children:a}),(0,G.jsx)("dd",{className:a==="trend"?aB(r):void 0,children:r})]},a))}):null}function aB(e){let t=e.trim(),n=t.startsWith("-")||/down|▼|↓/i.test(t),a=t.startsWith("+")||/up|▲|↑/i.test(t);return`hb-tone-${n?"bad":a?"good":"neutral"}`}function rB({card:e}){return e.needs?.text?(0,G.jsxs)("p",{className:`hb-card-needs hb-tone-${e.needs.tone??"warn"}`,children:[(0,G.jsx)("span",{className:"hb-card-dot"}),e.needs.text]}):uB(e)?(0,G.jsxs)("p",{className:"hb-card-needs hb-tone-neutral",children:[(0,G.jsx)("span",{className:"hb-card-dot"}),"unknown"]}):null}var oB={sm:52,md:64};function iB({ring:e}){let n=2*Math.PI*16,a=n/4*.9,r=e.label??(e.at!==void 0?e.stages[e.at]:"unknown"),o=JR[e.tone??"neutral"]??"var(--hb-accent)",i=e.size==="sm",l=oB[i?"sm":"md"];return(0,G.jsxs)("div",{className:i?"hb-card-ring-wrap hb-card-ring-wrap-sm":"hb-card-ring-wrap",children:[(0,G.jsxs)("svg",{className:i?"hb-card-ring hb-card-ring-sm":"hb-card-ring",viewBox:"0 0 40 40",width:l,height:l,role:"img","aria-label":BT(e),children:[(0,G.jsx)("title",{children:BT(e)}),e.stages.map((s,u)=>{let c=e.at===u;return(0,G.jsx)("circle",{cx:"20",cy:"20",r:16,fill:"none",stroke:c?o:"var(--hb-line-strong, var(--hb-line))",strokeOpacity:c?1:.55,strokeWidth:c?4.6:3,strokeLinecap:"round",strokeDasharray:`${a} ${n-a}`,transform:`rotate(${u*90-90} 20 20)`},u)})]}),(0,G.jsx)("span",{className:"hb-card-ring-caption",title:r,children:r})]})}var LT=64,ig=20;function lB(e){let t=Math.min(...e),n=Math.max(...e),a=1.5,r=ig-2*a,o=l=>n===t?ig/2:a+(1-(l-t)/(n-t))*r,i=l=>l/(e.length-1)*LT;return e.map((l,s)=>`${s?"L":"M"}${RT(i(s))} ${RT(o(l))}`).join("")}function RT(e){return Math.round(e*10)/10}function sB({values:e}){return(0,G.jsx)("svg",{className:"hb-card-spark",viewBox:`0 0 ${LT} ${ig}`,preserveAspectRatio:"none","aria-hidden":"true",children:(0,G.jsx)("path",{d:lB(e)})})}function lg(e){return e.trim().toLowerCase()==="unknown"}function uB(e){let t=(e.metrics??[]).some(a=>lg(a.value)),n=e.ring?.label?lg(e.ring.label):!1;return t||n}function BT(e){let t=`Lifecycle ${e.stages.join(" to ")}`,n=e.at!==void 0?`, now ${e.stages[e.at]}`:"",a=e.label?`, health ${e.label}`:"";return`${t}${n}${a}`}function cB(e){let t=e.status?`, ${e.status}`:"",n=e.needs?.text?`, needs you: ${e.needs.text}`:"",a=e.tags&&e.tags.length?`, ${e.tags.join(", ")}`:"",r=e.stale?", stale":"";return`${e.title}${t}${n}${a}${r}`}var dB=14,pB=3,hB=3,fB=24,bB=["active","parked","done","archived"],mB=["good","warn","bad","neutral"],gB=2,xB=60;function sg(e){if(typeof e!="string")return;let t=e.trim().toLowerCase();return mB.includes(t)?t:void 0}function yB(e){if(typeof e!="string")return;let t=e.trim().toLowerCase();return bB.includes(t)?t:void 0}function vB(e){if(typeof e!="string")return;let t=e.trim().toLowerCase();return t==="sm"?"sm":t==="md"?"md":void 0}function HT(e,t,n,a){let r=te([e.items,e.cards]),o=r?$T(r,t.at("items"),n,a):[],i=o.length?o:void 0,l=!i&&Array.isArray(e.shelves)?wB(e.shelves,t.at("shelves"),n,a):void 0;if(!i&&!l)return t.drop("cards needs items or shelves");let s=e.columns===1?1:e.columns===2?2:e.columns===3?3:void 0;return _({type:"cards",columns:s,items:i,shelves:l})}function $T(e,t,n,a){let r=[];return e.forEach((o,i)=>{let l=kB(o);if(!l){t.at(i).drop("card has no title");return}if([l.action,l.secondary].find(u=>u?.run&&ze(u.run))){t.at(i).drop(fn);return}r.push({...l,...qe(o,t.at(i),n,a)})}),r.length?U(r,dB,t,"cards"):[]}function wB(e,t,n,a){let r=[];return e.forEach((o,i)=>{let l=o&&typeof o=="object"?L(o.label,60):void 0;if(!l){t.at(i).drop("shelf has no label");return}let s=Array.isArray(o.items)?$T(o.items,t.at(i).at("items"),n,a):[];if(!s.length){t.at(i).drop("shelf has no card with a title");return}r.push({label:l,items:s})}),r.length?r:void 0}function kB(e){if(!e||typeof e!="object")return null;let t=L(e.title,80);return t?_({title:t,id:L(e.id,40),status:yB(e.status),span:e.span===1||e.span===2?e.span:void 0,ring:TB(e.ring),metrics:NB(e.metrics),needs:EB(e.needs),freshness:L(e.freshness,60),stale:typeof e.stale=="boolean"?e.stale:void 0,tags:CB(e.tags),action:DT(e.action),secondary:DT(e.secondary),owner:L(e.owner,40),milestone:L(e.milestone,60),trend:L(e.trend,20),budget:L(e.budget,40),arr:L(e.arr,40)}):null}function SB(e){return typeof e=="string"&&e.trim()!==""?e.trim():void 0}function TB(e){if(!e||typeof e!="object"||!Array.isArray(e.stages))return;let t=e.stages.filter(r=>typeof r=="string"&&r.trim()!=="").map(r=>r.trim()).slice(0,4);if(t.length!==4)return;let n=Number.isInteger(e.at)&&e.at>=0&&e.at<=3?e.at:void 0,a=vB(e.size);return _({stages:t,at:n,label:SB(e.label),tone:sg(e.tone),size:a})}function NB(e){if(!Array.isArray(e))return;let t=[];for(let n of e){if(!n||typeof n!="object")continue;let a=L(n.label,60),r=L(n.value,60)??(D(n.value)!==null?String(n.value):void 0);if(!(!a||r===void 0)&&(t.push(_({label:a,value:r,tone:sg(n.tone),trend:AB(n.trend)})),t.length>=pB))break}return t.length?t:void 0}function AB(e){if(!Array.isArray(e))return;let t=e.map(D).filter(n=>n!==null);return t.length>=gB?t.slice(-xB):void 0}function CB(e){if(!Array.isArray(e))return;let t=[];for(let n of e){let a=L(n,fB);if(a&&t.push(a),t.length>=hB)break}return t.length?t:void 0}function EB(e){if(!e||typeof e!="object")return;let t=L(e.text,160);return t?_({text:t,tone:sg(e.tone)}):void 0}function DT(e){if(!e||typeof e!="object")return;let t=L(e.label,60);if(t)return _({label:t,run:L(e.run,300),url:hk(e.url)})}var ug=S(j(),1);var lt=S(N(),1),MB={todo:"\u25CB",doing:"\u25D0",blocked:"\u2715",done:"\u25CF"},RB={todo:"neutral",doing:"good",blocked:"bad",done:"good"},BB={low:"neutral",med:"warn",high:"bad"};function UT({items:e,title:t}){let{send:n}=(0,ug.useContext)(ue),{chatActions:a}=(0,ug.useContext)(J);return(0,lt.jsxs)("figure",{className:"hb-tasks",children:[t&&(0,lt.jsx)("figcaption",{className:"hb-chart-title",children:t}),(0,lt.jsx)("ul",{className:"hb-task-list",children:e.map((r,o)=>(0,lt.jsx)(OB,{task:r,id:`items.${o}`,onRun:a&&r.run?()=>n(r.run):void 0},o))})]})}function OB({task:e,id:t,onRun:n}){let a=Xe({info:e.info,title:e.infoTitle??e.title,meta:[e.owner,e.due].filter(Boolean).join(" \xB7 ")||void 0,id:t}),r=e.status??"todo",o=(0,lt.jsxs)(lt.Fragment,{children:[(0,lt.jsx)("span",{className:`hb-task-box hb-tone-${RB[r]}`,"aria-hidden":"true",children:MB[r]}),(0,lt.jsxs)("span",{className:"hb-task-text",children:[(0,lt.jsx)("span",{className:`hb-task-title${r==="done"?" hb-task-done":""}`,children:e.title}),(e.owner||e.due||e.priority)&&(0,lt.jsxs)("span",{className:"hb-task-meta",children:[e.owner&&(0,lt.jsx)("span",{className:"hb-task-owner",children:e.owner}),e.due&&(0,lt.jsx)("span",{className:"hb-task-due",children:e.due}),e.priority&&(0,lt.jsx)("span",{className:`hb-task-prio hb-tone-${BB[e.priority]}`,children:e.priority})]}),e.note&&(0,lt.jsx)("span",{className:"hb-task-note",children:e.note})]})]}),i=`${e.title}, ${r}${e.owner?`, ${e.owner}`:""}`,l=e.run?(0,lt.jsx)("button",{type:"button",className:"hb-task-hit",disabled:!n,title:n?void 0:"No chat here.",onClick:n,children:o}):a.has?(0,lt.jsx)("div",{className:"hb-task-hit hb-task-static hb-task-open",onClick:a.open,children:o}):(0,lt.jsx)("div",{className:"hb-task-hit hb-task-static",children:o});return(0,lt.jsxs)("li",{className:a.has?"hb-task hb-task-has":"hb-task","aria-label":i,children:[l,a.mark,a.peek]})}var zB=40,_B=["todo","doing","blocked","done"],LB=["low","med","high"];function DB(e){if(typeof e!="string")return;let t=e.trim().toLowerCase();return _B.includes(t)?t:void 0}function HB(e){if(typeof e!="string")return;let t=e.trim().toLowerCase();return LB.includes(t)?t:void 0}function jT(e,t,n,a){let r=Array.isArray(e.items)?e.items:void 0;if(!r)return t.drop("tasks needs items");let o=[];return r.forEach((i,l)=>{let s=i&&typeof i=="object"?L(i.title,140):void 0;if(!s){t.at("items").at(l).drop("task needs a title");return}if(ze(i.run)){t.at("items").at(l).drop(fn);return}o.push(_({title:s,owner:L(i.owner,40),due:L(i.due,40),status:DB(i.status),priority:HB(i.priority),note:L(i.note,200),run:L(i.run,300),...qe(i,t.at("items").at(l),n,a)}))}),o.length?_({type:"tasks",title:L(e.title,80),items:U(o,zB,t,"tasks")}):t.drop("tasks has no titled task")}var IT=S(j(),1);var Ir=S(N(),1);function YT({title:e,body:t,sources:n,model:a}){let{externalResources:r}=(0,IT.useContext)(J);return(0,Ir.jsxs)("figure",{className:"hb-result",children:[e&&(0,Ir.jsx)("figcaption",{className:"hb-result-title",children:e}),(0,Ir.jsx)("p",{className:"hb-result-body",children:t}),n&&n.length>0&&(0,Ir.jsx)("ul",{className:"hb-result-sources",children:n.map((o,i)=>(0,Ir.jsx)("li",{children:r&&o.url?(0,Ir.jsx)("a",{href:o.url,target:"_blank",rel:"noreferrer",children:o.label}):o.label},i))}),a&&(0,Ir.jsxs)("div",{className:"hb-result-model",children:["by ",a]})]})}var $B=6;function GT(e,t){let n=L(e.body,2e3);if(!n)return t.drop("result needs body text");let a=Array.isArray(e.sources)?e.sources.map(r=>{let o=r&&typeof r=="object"?L(r.label,80):void 0;return o?_({label:o,url:we(r.url)}):null}).filter(Boolean).slice(0,$B):[];return _({type:"result",title:L(e.title,80),body:n,sources:a.length?a:void 0,model:L(e.model,60)})}var cg=S(j(),1);var Ua=S(N(),1);function XT({items:e,title:t}){let{send:n}=(0,cg.useContext)(ue),{chatActions:a}=(0,cg.useContext)(J);return(0,Ua.jsxs)("figure",{className:"hb-suggestions",children:[t&&(0,Ua.jsx)("figcaption",{className:"hb-chart-title",children:t}),(0,Ua.jsx)("ul",{className:"hb-sug-list",children:e.map((r,o)=>(0,Ua.jsxs)("li",{className:"hb-sug",children:[(0,Ua.jsx)("span",{className:"hb-sug-text",children:r.text}),r.reason&&(0,Ua.jsx)("span",{className:"hb-sug-reason",children:r.reason}),(r.accept||r.skip)&&(0,Ua.jsxs)("span",{className:"hb-sug-actions",children:[r.accept&&(0,Ua.jsx)("button",{type:"button",className:"hb-sug-btn hb-sug-accept",disabled:!a,title:a?void 0:"No chat here.",onClick:a?()=>n(r.accept):void 0,children:"Accept"}),r.skip&&(0,Ua.jsx)("button",{type:"button",className:"hb-sug-btn hb-sug-skip",disabled:!a,title:a?void 0:"No chat here.",onClick:a?()=>n(r.skip):void 0,children:"Skip"})]})]},o))})]})}var UB=20;function qT(e,t){let n=Array.isArray(e.items)?e.items:void 0;if(!n)return t.drop("suggestions needs items");let a=[];return n.forEach((r,o)=>{if(!r||typeof r!="object"){t.at("items").at(o).drop("suggestion needs text");return}let i=L(r.text,200);if(!i){t.at("items").at(o).drop("suggestion needs text");return}if(ze(r.accept)||ze(r.skip)){t.at("items").at(o).drop(fn);return}a.push(_({text:i,reason:L(r.reason,200),accept:L(r.accept,300),skip:L(r.skip,300)}))}),a.length?_({type:"suggestions",title:L(e.title,80),items:U(a,UB,t,"suggestions")}):t.drop("suggestions has no suggestion with text")}var VT=S(j(),1);var ge=S(N(),1),KT={pending:void 0,active:"In progress",blocked:"Blocked",skipped:"Skipped"};function dg(e,t){let n=t?"done":e.state?KT[e.state]?.toLowerCase()??e.state:"not started",a=e.sourceIds?.length?`, sources ${e.sourceIds.join(", ")}`:"";return`${e.text}, ${n}${a}`}function FT({title:e,numbered:t,items:n,ticked:a,path:r,density:o}){let[i,l]=XB(r,a,n.length),s=(0,VT.useId)(),u=i.length,c=u===n.length,p=n.filter((g,m)=>!i.includes(m)),d=p.filter(g=>g.state==="blocked").length,h=p.filter(g=>g.state==="skipped").length,f=n.some(g=>g.state)?YB(n,i):-1,x=o==="compact"&&!n.some(g=>g.info?.length);function v(g,m){let b=i.includes(m),y=b?void 0:g.state,w=y?KT[y]:void 0,k=`${s}-label-${m}`,T=w?`${s}-state-${m}`:void 0,B=g.owner?`${s}-owner-${m}`:void 0,O=g.note?`${s}-note-${m}`:void 0,E=g.sourceIds?.length?`${s}-source-${m}`:void 0,H=[T,B,O,E].filter(Boolean).join(" ")||void 0,$=["hb-check",b?"hb-check-on":y?`hb-check-${y}`:"",f===m?"hb-check-pointer":""];return(0,ge.jsx)(jB,{item:g,id:`items.${m}`,children:(0,ge.jsxs)("button",{type:"button",role:"checkbox","aria-checked":b,"aria-current":f===m?"step":void 0,"aria-labelledby":k,"aria-describedby":H,onClick:()=>l(m),className:$.join(" ").trim(),children:[(0,ge.jsx)("span",{className:"hb-check-mark",children:b?(0,ge.jsx)(fe,{name:"check",size:13,stroke:3}):t?m+1:null}),(0,ge.jsxs)("span",{className:"hb-check-text",children:[(0,ge.jsxs)("span",{className:"hb-check-line",children:[(0,ge.jsx)("span",{className:"hb-check-label",id:k,children:(0,ge.jsx)(Z,{text:g.text})}),w&&(0,ge.jsx)("span",{className:"hb-check-state",id:T,children:w}),g.owner&&(0,ge.jsx)("span",{className:"hb-check-owner",id:B,children:g.owner})]}),g.note&&(0,ge.jsx)("span",{className:"hb-check-note",id:O,children:g.note}),g.sourceIds?.length&&(0,ge.jsxs)("span",{className:"hb-check-source",id:E,children:["sources ",g.sourceIds.join(", ")]})]})]})},m)}return(0,ge.jsxs)("div",{className:"hb-card hb-checklist",children:[(0,ge.jsxs)("div",{className:"hb-checklist-head",children:[e&&(0,ge.jsx)("span",{className:"hb-card-title",children:(0,ge.jsx)(Z,{text:e})}),(0,ge.jsx)("span",{className:c?"hb-checklist-count hb-checklist-count-done":"hb-checklist-count","aria-live":"polite",children:IB(u,n.length,d,h)})]}),(0,ge.jsx)("div",{className:"hb-checklist-track","aria-hidden":"true",children:(0,ge.jsx)("span",{className:"hb-checklist-fill",style:{transform:`scaleX(${u/(n.length||1)})`}})}),x&&(0,ge.jsx)("div",{className:"hb-checklist-compact",role:"group","aria-label":e??"Phases",children:n.map((g,m)=>{let b=i.includes(m),y=b?void 0:g.state,w=["hb-check-seg",b?"hb-check-on":y?`hb-check-${y}`:"",f===m?"hb-check-pointer":""];return(0,ge.jsx)("button",{type:"button",role:"checkbox","aria-checked":b,"aria-current":f===m?"step":void 0,"aria-label":dg(g,b),title:dg(g,b),onClick:()=>l(m),className:w.join(" ").trim(),children:(0,ge.jsx)("span",{className:"hb-sr",children:dg(g,b)})},m)})}),!x&&GB(n).map((g,m)=>g.label?(0,ge.jsxs)("div",{className:"hb-checklist-group",role:"group","aria-labelledby":`${s}-group-${m}`,children:[(0,ge.jsx)("div",{className:"hb-checklist-group-label",id:`${s}-group-${m}`,children:(0,ge.jsx)(Z,{text:g.label})}),g.rows.map(({item:b,index:y})=>v(b,y))]},m):(0,ge.jsx)("div",{className:"hb-checklist-plain",children:g.rows.map(({item:b,index:y})=>v(b,y))},m))]})}function jB({item:e,id:t,children:n}){let a=Xe({info:e.info,title:e.infoTitle??e.text,id:t});return(0,ge.jsxs)(ge.Fragment,{children:[(0,ge.jsxs)("div",{className:a.has?"hb-checklist-row hb-checklist-row-info":"hb-checklist-row",children:[n,a.mark]}),a.peek]})}function IB(e,t,n,a){let r=e===t?"All done":`${e} of ${t} done`,o=[n?`${n} blocked`:"",a?`${a} skipped`:""].filter(Boolean);return o.length?`${r}, ${o.join(", ")}`:r}function YB(e,t){let n=r=>!t.includes(r),a=e.findIndex((r,o)=>r.state==="active"&&n(o));return a>=0?a:e.findIndex((r,o)=>r.state==="pending"&&n(o))}function GB(e){let t=[];return e.forEach((n,a)=>{let r=t[t.length-1],o={item:n,index:a};n.group?r?.label===n.group?r.rows.push(o):t.push({label:n.group,rows:[o]}):r&&!r.label?r.rows.push(o):t.push({rows:[o]})}),t}function XB(e,t,n){let[a,r]=ua({path:e,door:"always",standaloneDurable:!0,initial:()=>t,revive:o=>jk(o,n),stored:o=>o});return[a,o=>r(Uk(a,o))]}var qB="item state is pending, active, done, blocked or skipped",VB={pending:"pending",todo:"pending","to do":"pending",active:"active","in progress":"active",doing:"active",done:"done",complete:"done",completed:"done",blocked:"blocked",skipped:"skipped"},KB=40;function QT(e,t,n,a){let r=FB(e,t,n,a);if(!r.length)return t.drop("checklist has no item with text");let o=U(r,KB,t,"items"),i=[],l=[];o.forEach((p,d)=>{i.push(_({text:p.text,group:p.group,id:p.id,state:p.state,owner:p.owner,note:p.note,sourceIds:p.sourceIds,info:p.info,infoTitle:p.infoTitle})),p.done&&l.push(d)});let s=e.numbered===!0||e.ordered===!0,u=M([e.title,e.label],80),c=QB(e.density);return _({type:"checklist",title:u,numbered:s,items:i,ticked:l,path:t.path,density:c})}function FB(e,t,n,a){let r=[];return te([e.items,e.tasks,e.steps])?.forEach((l,s)=>{let u=ZT(l,void 0,t.at("items").at(s),n,a);u?r.push(u):t.at("items").at(s).drop("item has no text")}),(te([e.groups,e.sections])??[]).forEach((l,s)=>{let u=M([l?.label,l?.title,l?.name],60);(te([l?.items,l?.tasks])??[]).forEach((p,d)=>{let h=ZT(p,u,t.at("groups").at(s).at("items").at(d),n,a);h?r.push(h):t.at("groups").at(s).at("items").at(d).drop("item has no text")})}),r}function ZT(e,t,n,a,r){if(typeof e=="string"){let u=M([e],160);return u?{text:u,group:t,done:!1}:null}if(!e||typeof e!="object")return null;let o=M([e.text,e.title,e.label,e.name],160);if(!o)return null;let i=M([e.group,e.section,e.category],60)??t,l=typeof e.id=="string"&&e.id.trim()?e.id.trim().slice(0,40):void 0,s=PB(e.state,n);return{text:o,group:i,id:l,done:e.done===!0||e.checked===!0||s==="done",state:s==="done"?void 0:s,owner:M([e.owner],40),note:M([e.note],120),sourceIds:ZB(e.sourceIds??e.sources,n),...qe(e,n,a,r)}}function ZB(e,t){if(!Array.isArray(e))return;let n=e.map(a=>typeof a=="string"&&a.trim()?a.trim().slice(0,40):void 0).filter(a=>a!==void 0).slice(0,4);return e.length>4&&t.drop("item keeps 4 source ids"),n.length?n:void 0}function QB(e){return typeof e=="string"&&e.trim().toLowerCase()==="compact"?"compact":void 0}function PB(e,t){if(e!=null){if(typeof e=="string"){let n=VB[e.trim().toLowerCase()];if(n)return n}t.drop(qB)}}var pg=S(j(),1);function PT(e){if(e<=4)return Math.max(1,e);let t=n=>e%n||n;return t(3)/3>t(4)/4?3:4}var ht=S(N(),1);function WT({title:e,cards:t}){let n=Yt(),[a,r]=(0,pg.useState)(()=>t.map(()=>!1)),o=l=>r(s=>s.map((u,c)=>c===l?!u:u)),i=n&&t.some(l=>l.image);return(0,ht.jsxs)("div",{className:"hb-flip",children:[e&&(0,ht.jsx)("div",{className:"hb-card-title",children:e}),(0,ht.jsx)("div",{className:i?"hb-flip-grid hb-flip-tall":"hb-flip-grid",style:{"--hb-flip-cols":PT(t.length)},children:t.map((l,s)=>(0,ht.jsx)(WB,{card:l,place:`${s+1} of ${t.length}`,turned:a[s]===!0,onTurn:()=>o(s)},s))})]})}function WB({card:e,place:t,turned:n,onTurn:a}){let r=Yt(),[o,i]=(0,pg.useState)(!1),l=r&&e.image&&!o?e.image:void 0,s=n?`${e.front}: ${e.back}`:`${e.front}, tap to see the answer`;return(0,ht.jsx)("button",{type:"button",className:"hb-flip-card",onClick:a,"aria-pressed":n,"aria-label":s,children:(0,ht.jsxs)("span",{className:n?"hb-flip-inner hb-flip-turned":"hb-flip-inner",children:[(0,ht.jsxs)("span",{className:"hb-flip-face hb-flip-front",children:[(0,ht.jsx)("span",{className:"hb-flip-label",children:t}),(0,ht.jsx)("span",{className:"hb-flip-question",children:(0,ht.jsx)(Z,{text:e.front})}),(0,ht.jsxs)("span",{className:"hb-flip-foot",children:[(0,ht.jsx)("span",{children:"Tap to turn"}),(0,ht.jsx)("span",{"aria-hidden":"true",children:"\u21BB"})]})]}),(0,ht.jsxs)("span",{className:"hb-flip-face hb-flip-back",children:[l&&(0,ht.jsx)("img",{src:l,alt:"",loading:"lazy",referrerPolicy:"no-referrer",onError:()=>i(!0)}),(0,ht.jsx)("span",{className:"hb-flip-label",children:"Answer"}),(0,ht.jsx)("span",{className:"hb-flip-answer",children:(0,ht.jsx)(Z,{text:e.back})})]})]})})}var JB=140,eO=260;function JT(e,t){let n=Array.isArray(e.cards)?e.cards:[],a=[];return n.forEach((r,o)=>{let i=Ke([r?.front,r?.question],JB),l=Ke([r?.back,r?.answer],eO);if(!i||!l){t.at("cards").at(o).drop("card needs a front and a back");return}a.push(_({front:i,back:l,image:we(r.image)}))}),a.length?_({type:"flip",title:L(e.title,60),cards:U(a,12,t,"cards")}):t.drop("flip has no cards")}var vn=S(j(),1);function Ql(){return typeof window.matchMedia=="function"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches}function tN(e,t,n){let a=t.left>=e.right-1||e.left>=t.right-1,r=l=>({x:(l.left+l.right)/2,y:(l.top+l.bottom)/2});if(!n)return a?[{x:e.right,y:r(e).y},{x:t.left,y:r(e).y}]:[{x:r(e).x,y:e.bottom},{x:r(t).x,y:t.top}];if(a){let l={x:r(e).x,y:e.top},s={x:r(t).x,y:t.top};return eN(l,{x:(l.x+s.x)/2,y:Math.min(e.top,t.top)-40},s)}let o={x:e.right,y:r(e).y},i={x:t.right,y:r(t).y};return eN(o,{x:Math.max(e.right,t.right)+34,y:(o.y+i.y)/2},i)}function eN(e,t,n,a=16){return Array.from({length:a+1},(r,o)=>{let i=o/a,l=1-i;return{x:l*l*e.x+2*l*i*t.x+i*i*n.x,y:l*l*e.y+2*l*i*t.y+i*i*n.y}})}function hg(e,t,n,a){let r=e.map(c=>c.holds??[]),o=c=>c===void 0?-1:e.findIndex(p=>p.id===c),i=fg(e,n),l=new Set,s=t.map(()=>0),u;for(let c of n.slice(0,a+1)){let p=o(c.node);p===0&&l.size&&(l=new Set,s=t.map(()=>0)),p>=0&&l.add(p);for(let[h,f]of Object.entries(c.holds??{})){let x=o(h);x>=0&&(r[x]=f)}let d=t.findIndex(h=>p>=h.from&&p<=h.to);if(d>=0){let h=t[d].count??1/0;s[d]=Math.min(h,Math.max(1,s[d])+(c.tick??0))}u=p>=0?p:void 0}return{holds:r,seen:i&&n.length?l:null,lit:u,layers:s}}function fg(e,t){return e.some(n=>n.holds)||t.some(n=>n.holds||n.send||n.tick)}var ie=S(N(),1),tO=88,nO=24,aO=16,rO=104,oO=420,iO=260,lO=3e3,sO=[];function uO(e,t,n,a=!1){return e*(a?rO:tO)+(e-1)*nO+t*aO<=n}function cO(e,t){let n=[];for(let a=0;a<e;a++){let r=t.find(o=>o.from===a);r?(n.push({start:a,end:r.to,group:r}),a=r.to):n.push({start:a,end:a})}return n}function aN({id:e,title:t,direction:n,nodes:a,groups:r=[]}){let o=(0,vn.useRef)(null),i=(0,vn.useRef)(null),l=(0,vn.useRef)([]),s=Jt(o),[u,c]=(0,vn.useState)(null),p=lk(e),d=p?.steps??sO,h=(0,vn.useMemo)(()=>hg(a,r,d,p?.at??0),[a,r,d,p?.at]),x=pO(p,a,r,h,i,l,o)??h,v=fg(a,d),g=x.holds.some(T=>T.length>0),m=(0,vn.useId)(),b=n==="down"||!uO(a.length,r.length,s,g),y=u===null?void 0:a[u],w=(T,B,O)=>(0,ie.jsxs)("li",{className:"hb-flow-step",children:[O&&(0,ie.jsx)(nN,{}),(0,ie.jsx)(hO,{node:T,chips:x.holds[B],lit:x.lit===B,idle:x.seen!==null&&!x.seen.has(B),open:u===B,panelId:m,boxRef:E=>{l.current[B]=E},onTap:()=>c(E=>E===B?null:B)})]},B);function k(T){T.key==="Escape"&&u!==null&&c(null)}return(0,ie.jsxs)("div",{className:"hb-card hb-flow",onKeyDown:k,children:[t&&(0,ie.jsx)("div",{className:"hb-card-title",children:t}),(0,ie.jsxs)("div",{ref:o,className:"hb-flow-box",children:[(0,ie.jsx)("ol",{className:`hb-flow-chain ${b?"hb-flow-down":"hb-flow-right"}`,children:cO(a.length,r).map(({start:T,end:B,group:O})=>O?(0,ie.jsxs)("li",{className:"hb-flow-step",style:{flexGrow:B-T+1},children:[T>0&&(0,ie.jsx)(nN,{}),(0,ie.jsxs)("div",{className:"hb-flow-group",children:[(0,ie.jsxs)("div",{className:"hb-flow-group-head",children:[(0,ie.jsx)("span",{className:"hb-flow-group-label",children:O.label}),O.count!==void 0&&(0,ie.jsx)(dO,{layer:x.layers[r.indexOf(O)],count:O.count})]}),(0,ie.jsx)("ol",{className:"hb-flow-chain",children:a.slice(T,B+1).map((E,H)=>w(E,T+H,H>0))})]})]},T):(0,ie.jsx)(vn.Fragment,{children:w(a[T],T,T>0)},T))}),v&&p&&(0,ie.jsx)("div",{ref:i,className:"hb-flow-packet","aria-hidden":"true"})]}),y?.note&&(0,ie.jsxs)("div",{id:m,className:"hb-flow-panel",role:"region","aria-label":y.label,children:[(0,ie.jsx)("div",{className:"hb-flow-panel-title",children:y.label}),(0,ie.jsx)("p",{className:"hb-flow-note",children:(0,ie.jsx)(Z,{text:y.note})})]})]})}function dO({layer:e,count:t}){return(0,ie.jsx)("span",{className:"hb-chip hb-chip-soft hb-flow-count",children:e?`layer ${e} of ${t}`:`\xD7 ${t}`})}function pO(e,t,n,a,r,o,i){let[l,s]=(0,vn.useState)(null);return(0,vn.useLayoutEffect)(()=>{let u=e&&e.from!==null&&e.at===e.from+1?e.steps[e.at]:void 0,c=r.current;if(!e||!u||!(u.send||u.tick)||!c||typeof c.animate!="function"||Ql()){s(null);return}let p=hg(t,n,e.steps,e.from),d=!0,h=null,f=v=>{let g=o.current[v],m=i.current?.getBoundingClientRect();if(!g||!m)return null;let b=g.getBoundingClientRect();return{left:b.left-m.left,top:b.top-m.top,right:b.right-m.left,bottom:b.bottom-m.top}},x=async(v,g,m)=>{let b=f(v),y=f(g);if(!b||!y)return d;let w=tN(b,y,g<=v);c.style.opacity="1",h=c.animate(w.map(k=>({transform:`translate(${k.x}px, ${k.y}px)`})),{duration:m,easing:"ease-in-out",fill:"forwards"});try{return await h.finished,d}catch{return!1}finally{c.style.opacity="0"}};return s(p),(async()=>{let v=u.tick?n.findIndex(g=>a.lit!==void 0&&a.lit>=g.from&&a.lit<=g.to):-1;if(v>=0){let{from:g,to:m}=n[v],b=Math.min(iO,lO/(2*u.tick));for(let y=1;y<=u.tick;y++){let w=p.layers.map((k,T)=>T===v?Math.min(n[v].count??1/0,Math.max(1,k)+y):k);if(!await x(m,g,b)||(s({...p,lit:g,layers:w}),!await x(g,m,b)))return;s({...p,lit:m,layers:w})}}u.send&&p.lit!==void 0&&a.lit!==void 0&&!await x(p.lit,a.lit,oO)||d&&s(null)})(),()=>{d=!1,h?.cancel()}},[e]),l}function hO({node:e,chips:t,lit:n,idle:a,open:r,panelId:o,boxRef:i,onTap:l}){let s=`hb-flow-node${n?" hb-flow-lit":""}${r?" hb-flow-open":""}${a?" hb-flow-idle":""}`,u=t.length>0&&(0,ie.jsx)(fO,{chips:t},JSON.stringify(t)),c=(0,ie.jsxs)(ie.Fragment,{children:[e.icon&&(0,ie.jsx)("span",{className:"hb-flow-icon",children:(0,ie.jsx)(fe,{name:e.icon,size:14})}),(0,ie.jsx)("span",{className:"hb-flow-label",children:e.label})]});return e.note?(0,ie.jsxs)("button",{ref:i,type:"button",className:s,"aria-expanded":r,"aria-controls":r?o:void 0,"aria-current":n?"step":void 0,onClick:l,children:[c,(0,ie.jsx)("span",{className:"hb-flow-more","aria-hidden":"true",children:r?"\u2212":"+"}),u]}):(0,ie.jsxs)("div",{ref:i,className:s,"aria-current":n?"step":void 0,children:[c,u]})}function fO({chips:e}){return(0,ie.jsx)("span",{className:"hb-flow-holds",children:e.map((t,n)=>(0,ie.jsx)("span",{className:t.accent?"hb-flow-chip hb-flow-chip-accent":"hb-flow-chip",children:t.text},n))})}function nN(){return(0,ie.jsx)("span",{className:"hb-flow-arrow","aria-hidden":"true",children:(0,ie.jsx)("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:(0,ie.jsx)("path",{d:"M4 12h15M13 6l6 6-6 6"})})})}var bO=10,mO=3,gO=10,xO=16,yO="group needs a label and a run of node ids next to each other";function rN(e,t){let n=te([e.nodes,e.stages])??[],a=[],r=new Set;if(n.forEach((l,s)=>{let u=M([l?.label,l?.title,l?.name],40);if(!u){t.at("nodes").at(s).drop("node needs a label");return}let c=To(l.id);c!==void 0&&r.has(c)&&(c=void 0),c!==void 0&&r.add(c);let p=bg(l.holds,t.at("nodes").at(s).at("holds"));a.push(_({id:c,label:u,icon:So(l.icon),note:M([l.note,l.text,l.description],280),holds:p}))}),a.length<2)return t.drop("flow needs at least 2 nodes");let o=U(a,bO,t,"nodes"),i=vO(e.groups,o,t);return _({type:"flow",id:To(e.id),title:L(e.title,80),direction:e.direction==="down"?"down":"right",nodes:o,groups:i.length?i:void 0})}function vO(e,t,n){if(!Array.isArray(e))return[];let a=[],r=new Set;return e.forEach((o,i)=>{let l=n.at("groups").at(i),s=L(o?.label,40),c=(Array.isArray(o?.nodes)?o.nodes:[]).map(x=>t.findIndex(v=>v.id!==void 0&&v.id===x)),p=c[0],d=c.length>0&&c.every((x,v)=>x>=0&&x===p+v);if(!s||!d){l.drop(yO);return}if(c.some(x=>r.has(x))){l.drop("groups can't share nodes");return}c.forEach(x=>r.add(x));let h=D(o.count),f=h!==null&&Number.isInteger(h)&&h>=2&&h<=100?h:void 0;o.count!==void 0&&f===void 0&&l.drop("count is a whole number from 2 to 100; left out"),a.push(_({label:s,from:p,to:c[c.length-1],count:f}))}),U(a,mO,n,"groups")}function bg(e,t){if(!Array.isArray(e))return;let n=[];for(let a of e){let r=ar(a&&typeof a=="object"?a.text:a,xO);r!==void 0&&n.push(_({text:r,accent:a?.tone==="accent"?!0:void 0}))}return U(n,gO,t,"chips")}var _t=S(j(),1);var iN=S(j(),1),Au=Object.freeze({status:null,record:null}),lN=()=>()=>{};function oN(e){return e==="pending"||e==="sent"||e==="unknown"}var Sp=class{active=!1;entries=new Map;listeners=new Set;activate(){this.active=!0}dispose(){this.active=!1,this.entries.clear()}getSnapshot(t){return this.entries.get(t)?.snapshot??Au}subscribe=t=>(this.listeners.add(t),()=>{this.listeners.delete(t)});publish(t,n){this.entries.set(t,n);for(let a of[...this.listeners])if(this.listeners.has(a))try{a()}catch{}}begin(t){let n=this.getSnapshot(t);if(!this.active||n.record!==null||oN(n.status)||n.status==="drafted"||n.status==="blocked")return null;let a={};return this.publish(t,{snapshot:Object.freeze({status:"pending",record:null}),token:a}),a}finish(t,n,a,r,o){if(!this.active||this.entries.get(t)?.token!==n)return;let i={snapshot:Object.freeze({status:a,record:a==="sent"?r:null}),token:null};this.publish(t,i),a==="sent"&&this.active&&this.entries.get(t)===i&&o?.(r)}edit(t){let n=this.getSnapshot(t);return!this.active||n.record!==null||oN(n.status)?!1:(n.status!==null&&this.publish(t,{snapshot:Au,token:null}),!0)}},Tp=(0,iN.createContext)(null);var wO=12,kO=60,SO=100,mg=80,TO=80,NO=40,sN=20,AO=60,Cu=500,CO=["select","radio","checkbox","text","slider"],EO=/^[A-Za-z_][\w-]{0,39}$/,MO=["__proto__","constructor","prototype"],RO={select:"select",dropdown:"select",radio:"radio",choice:"radio",checkbox:"checkbox",checkboxes:"checkbox",multi:"checkbox",multiselect:"checkbox",text:"text",input:"text",textarea:"text",slider:"slider",range:"slider"};function cN(e,t){let n=te([e.fields,e.inputs,e.questions]);if(!n)return t.drop("form needs fields");let a=[];if(n.forEach((l,s)=>{let u=t.at("fields").at(s),c=zO(l,u);if(c){if(a.some(p=>p.id===c.id)){u.drop(`field id "${c.id}" is used twice`);return}a.push(c)}}),!a.length)return t.drop("form has no usable field");let r=M([e.title,e.label],80),o=BO(M([e.id,e.name],60),r),i=M([e.submit,e.button],24)??"Send";return _({type:"form",id:o,title:r,submit:i,fields:U(a,wO,t,"fields"),path:t.path})}function BO(e,t){return e||(t??"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,40)||"form-1"}function OO(e,t=SO){if(e.length<=t)return e;let n=e.slice(0,t-1),a=n.lastIndexOf(" ");return`${(a>t/2?n.slice(0,a):n).trimEnd()}\u2026`}function zO(e,t){if(!e||typeof e!="object")return t.drop("field is not an object");let n=String(e.kind??e.type??"").trim().toLowerCase(),a=RO[n];if(!a)return t.drop(`field kind "${n}" isn't one of ${CO.join(", ")}`);let r=M([e.id,e.name,e.key],200);if(!r)return t.drop("field needs an id");if(!EO.test(r))return t.drop('field id must be a word like "where" (letters, digits, _ or -)');if(MO.includes(r))return t.drop(`field id "${r}" is reserved`);let o=M([e.label,e.title],400),i=M([e.group,e.section],NO),l=_({id:r,label:o?OO(o):r,group:i,required:e.required===!0});if(a==="text")return DO(e,n,l);if(a==="slider")return HO(e,l,t);let s=LO(te([e.options,e.choices])??[],t);if(!s.length)return t.drop(`${a} needs options`);let u=s.map(d=>d.value);if(a==="checkbox"){let d=_O(e.value).map(h=>String(h)).filter(h=>u.includes(h));return{...l,kind:a,options:s,value:[...new Set(d)]}}let c=zr([e.value,e.default]),p=c!==void 0&&u.includes(c)?c:void 0;return _({...l,kind:a,options:s,value:p})}function _O(e){return Array.isArray(e)?e:e===void 0?[]:[e]}function LO(e,t){let n=[];for(let a of e){let r=!!a&&typeof a=="object",o=r?zr([a.value,a.id,a.label],mg):zr([a],mg);if(o===void 0||n.some(s=>s.value===o))continue;let i=(r?M([a.label,a.name],mg):void 0)??o,l=r?M([a.note,a.description],TO):void 0;n.push(_({value:o,label:i,note:l}))}return U(n,kO,t,"options")}function DO(e,t,n){let a=M([e.placeholder,e.hint],AO),r=e.multiline===!0||t==="textarea",o=M([e.value,e.default],Cu);return _({...n,kind:"text",placeholder:a,multiline:r,value:o})}function HO(e,t,n){let a=D(e.min)??0,r=D(e.max)??100;if(a>=r)return n.drop("slider needs min below max");let o=D(e.step),i=o!==null&&o>0?o:Mm((r-a)/100),l=gg(D(e.value)??D(e.default)??a,a,r,i);return _({...t,kind:"slider",min:a,max:r,step:i,value:l,unit:M([e.unit],12),ends:$O(e.ends)})}function $O(e){if(!Array.isArray(e)||e.length!==2)return;let t=M([e[0]],sN),n=M([e[1]],sN);return t&&n?[t,n]:void 0}function gg(e,t,n,a){let r=Math.min(n,Math.max(t,e)),o=Math.min(n,t+Math.round((r-t)/a)*a);return Number(o.toFixed(Math.max(uN(a),uN(t))))}function uN(e){let t=String(e),n=t.indexOf(".");return n===-1?0:t.length-n-1}function Eu(e){let t={};for(let n of e.fields)n.kind==="checkbox"?t[n.id]=[...n.value]:n.kind==="slider"?t[n.id]=n.value:n.kind==="text"?t[n.id]=n.value??"":t[n.id]=n.value??null;return t}function dN(e){return typeof e=="number"?!0:Array.isArray(e)?e.length>0:typeof e=="string"&&e.trim()!==""}function pN(e,t,n){return n?!1:e.fields.every(a=>!a.required||dN(t[a.id]))}function UO(e,t){if(!dN(t??null))return"";if(e.kind==="slider")return La(t,e.unit);if(e.kind==="text")return String(t).trim().split(/\s*\n\s*/).join(" / ");let n=a=>e.options.find(r=>r.value===a)?.label??a;return e.kind==="checkbox"?t.map(n).join(", "):n(String(t))}function xg(e,t){let n=e[t].group;return n?e[t-1]?.group!==n:!1}function hN(e,t){let n=[e.title?`Form: ${e.title} (${e.id})`:`Form: ${e.id}`];return e.fields.forEach((a,r)=>{xg(e.fields,r)&&n.push(`\u2014 ${a.group} \u2014`),n.push(`${a.label}: ${UO(a,t[a.id])||"(none)"}`)}),n.join(`
`)}function fN(e){return{sent:!0,values:{...e}}}function yg(e,t){if(!e||typeof e!="object"||e.sent!==!0)return null;let n=e.values,a=Eu(t);if(!n||typeof n!="object"||Array.isArray(n))return a;for(let r of t.fields){if(!Object.prototype.hasOwnProperty.call(n,r.id))continue;let o=mN(r,n[r.id]);o!==void 0&&(a[r.id]=o)}return a}function bN(e,t){if(!e||typeof e!="object"||Array.isArray(e))return null;let n=e,a=Eu(t);for(let r of t.fields){if(!Object.prototype.hasOwnProperty.call(n,r.id))continue;let o=mN(r,n[r.id]);o!==void 0&&(a[r.id]=o)}return a}function mN(e,t){if(e.kind==="slider")return typeof t=="number"&&isFinite(t)?gg(t,e.min,e.max,e.step):void 0;if(e.kind==="text")return typeof t=="string"&&t.length<=Cu?t:void 0;let n=e.options.map(a=>a.value);return e.kind==="checkbox"?Array.isArray(t)?n.filter(a=>t.includes(a)):void 0:t===null?null:typeof t=="string"&&n.includes(t)?t:void 0}var ne=S(N(),1);function gN(e){let{send:t,blockId:n,sessionScope:a}=(0,_t.useContext)(ue),r=(0,_t.useContext)(or),{chatActions:o,completeDraftedForms:i}=(0,_t.useContext)(J),l=(0,_t.useContext)(Tp),s=(0,_t.useContext)(_r),u=(0,_t.useContext)(ir),c=JSON.stringify(e),p=l!==null&&r!==null?JSON.stringify([u,r,c]):null,d=(0,_t.useSyncExternalStore)(l?.subscribe??lN,()=>l!==null&&p!==null?l.getSnapshot(p):Au,()=>Au),[h,f]=ua({door:"identity",field:"~v",initial:()=>Eu(e),revive:I=>bN(I,e),stored:I=>I}),[x,v]=ua({path:e.path,door:"always",standaloneDurable:!0,initial:()=>null,revive:I=>yg(I,e)!==null?I:null,stored:I=>I}),g=x??d.record,[m,b]=(0,_t.useState)(null),y=p===null?m:d.status,w=(0,_t.useRef)(null),k=(0,_t.useRef)(null),T=(0,_t.useRef)({record:g,setRecord:v});(0,_t.useLayoutEffect)(()=>{T.current={record:g,setRecord:v}});function B(I){w.current=I,b(I)}(0,_t.useLayoutEffect)(()=>{let I={};return k.current=I,w.current==="pending"&&B("unknown"),()=>{k.current=null}},[n,a,r,c,o]);let O=g!==null,H=(g!==null?yg(g,e):null)??h,$=O||y==="pending"||y==="unknown"||y==="sent",Y=o&&!$&&!(y==="drafted"||y==="blocked")&&pN(e,H,O);function xe(I,F){if(l!==null&&p!==null){if(T.current.record!==null||!l.edit(p))return;f({...H,[I]:F});return}T.current.record!==null||w.current==="pending"||w.current==="unknown"||w.current==="sent"||(w.current!==null&&B(null),f({...H,[I]:F}))}async function je(){let I=k.current;if(!Y||T.current.record!==null)return;let F=null;if(l!==null&&p!==null){if(F=l.begin(p),F===null)return}else{if(I===null||w.current==="pending"||w.current==="sent"||w.current==="unknown"||w.current==="drafted"||w.current==="blocked")return;B("pending")}let Ft=fN(H),ja="unknown";try{let he=await t(hN(e,Ft.values));typeof he=="string"&&Object.prototype.hasOwnProperty.call(_a,he)&&(ja=he)}catch{}if(l!==null&&p!==null&&F!==null){l.finish(p,F,ja,Ft,s!==null&&e.path.length>0?he=>{s.edit(e.path,he)}:void 0);return}if(k.current===I){if(T.current.record!==null){B("sent");return}(ja==="sent"||ja==="drafted"&&i===!0&&l===null)&&T.current.setRecord(Ft),B(ja)}}return(0,ne.jsxs)("form",{className:O?"hb-card hb-form hb-form-sent":"hb-card hb-form","aria-disabled":$,onSubmit:I=>{I.preventDefault(),je()},onKeyDown:I=>{let F=I.target;I.defaultPrevented||I.key!=="Enter"||I.nativeEvent.isComposing||I.keyCode===229||I.altKey||I.ctrlKey||I.metaKey||I.shiftKey||!(F instanceof HTMLInputElement)||F.type!=="text"||F.form!==I.currentTarget||(I.preventDefault(),I.repeat||je())},children:[e.title&&(0,ne.jsx)("div",{className:"hb-card-title",children:(0,ne.jsx)(Z,{text:e.title})}),(0,ne.jsx)("fieldset",{disabled:$,children:e.fields.map((I,F)=>(0,ne.jsxs)("div",{children:[xg(e.fields,F)&&(0,ne.jsx)("div",{className:"hb-form-group",children:(0,ne.jsx)(Z,{text:I.group})}),(0,ne.jsx)(jO,{field:I,value:H[I.id],onChange:Ft=>xe(I.id,Ft)})]},I.id))}),(0,ne.jsxs)("div",{className:"hb-form-foot",children:[!o&&!O&&(0,ne.jsx)("span",{role:"note",children:"Sending unavailable in this view."}),O&&(0,ne.jsx)("span",{className:"hb-form-done",role:"status",children:"\u2713 Sent"}),!O&&y!==null&&y!=="sent"&&(0,ne.jsx)("span",{className:"hb-form-note",role:"status",children:y==="pending"?"Sending\u2026":_a[y]}),(0,ne.jsx)("button",{type:"submit",className:"hb-pill hb-pill-solid",disabled:!Y,onClick:I=>{I.preventDefault(),je()},children:e.submit})]})]})}function jO({field:e,value:t,onChange:n}){if(e.kind==="slider"){let a=typeof t=="number"?t:e.value;return(0,ne.jsxs)("label",{className:"hb-form-field",children:[(0,ne.jsxs)("span",{className:"hb-calc-head",children:[(0,ne.jsx)("span",{className:"hb-calc-label",children:(0,ne.jsx)(Z,{text:e.label})}),(0,ne.jsx)("span",{className:"hb-calc-value",children:La(a,e.unit)})]}),(0,ne.jsx)("input",{type:"range",className:"hb-range",min:e.min,max:e.max,step:e.step,value:a,onChange:r=>n(Number(r.target.value))}),e.ends&&(0,ne.jsxs)("span",{className:"hb-form-ends",children:[(0,ne.jsx)("span",{children:e.ends[0]}),(0,ne.jsx)("span",{children:e.ends[1]})]})]})}if(e.kind==="text"){let r={className:"hb-input",value:typeof t=="string"?t:"",maxLength:Cu,placeholder:e.placeholder};return(0,ne.jsxs)("label",{className:"hb-form-field",children:[(0,ne.jsx)("span",{className:"hb-form-label",children:(0,ne.jsx)(Z,{text:e.label})}),e.multiline?(0,ne.jsx)("textarea",{...r,rows:3,onChange:o=>n(o.target.value)}):(0,ne.jsx)("input",{type:"text",...r,onChange:o=>n(o.target.value)})]})}if(e.kind==="select"){let a=e.options.find(r=>r.value===t);return(0,ne.jsxs)("label",{className:"hb-form-field",children:[(0,ne.jsx)("span",{className:"hb-form-label",children:(0,ne.jsx)(Z,{text:e.label})}),(0,ne.jsxs)("select",{className:"hb-input",value:a?a.value:"",onChange:r=>n(r.target.value),children:[!a&&(0,ne.jsx)("option",{value:"",disabled:!0,children:"Choose\u2026"}),e.options.map(r=>(0,ne.jsx)("option",{value:r.value,children:r.label},r.value))]}),a?.note&&(0,ne.jsx)("span",{className:"hb-form-note",children:a.note})]})}return(0,ne.jsx)(IO,{field:e,value:t,onChange:n})}function IO({field:e,value:t,onChange:n}){let a=e.kind==="radio",r=a?[String(t??"")]:Array.isArray(t)?t:[];function o(i){if(a)return n(i.value);let l=r.includes(i.value)?r.filter(s=>s!==i.value):[...r,i.value];n(e.options.map(s=>s.value).filter(s=>l.includes(s)))}return(0,ne.jsxs)("div",{className:"hb-form-field",role:a?"radiogroup":"group","aria-label":e.label,children:[(0,ne.jsx)("span",{className:"hb-form-label",children:(0,ne.jsx)(Z,{text:e.label})}),(0,ne.jsx)("div",{className:"hb-options",children:e.options.map(i=>{let l=r.includes(i.value);return(0,ne.jsxs)("button",{type:"button",role:a?"radio":"checkbox","aria-checked":l,onClick:()=>o(i),className:l?"hb-option hb-option-on":"hb-option",children:[i.label,i.note&&(0,ne.jsx)("span",{className:"hb-option-note",children:i.note})]},i.value)})})]})}var Ap=S(j(),1);function xN(e){let t=1/0,n=-1/0;for(let a of e)for(let r of a)r!==null&&(t=Math.min(t,r),n=Math.max(n,r));return t===1/0?{low:0,high:0}:{low:t,high:n}}function yN(e,t,n){if(e===null)return"var(--hb-well)";let a,r;if(n==="diverging"){let i=Math.max(Math.abs(t.low),Math.abs(t.high));a=e<0?"--hb-warn":"--hb-good",r=i===0?0:Math.abs(e)/i}else{let i=t.high-t.low;a="--hb-accent",r=i===0?1:(e-t.low)/i}let o=Math.round(10+60*r);return`color-mix(in srgb, var(${a}) ${o}%, transparent)`}function Np(e,t){if(e===null)return"\u2013";let n=Number.isInteger(e)?String(e):e.toFixed(1);return t?t==="%"?`${n}%`:`${n} ${t}`:n}var ka=S(N(),1),YO=6;function vN({title:e,rows:t,cols:n,values:a,unit:r,scale:o}){let[i,l]=(0,Ap.useState)(null),s=xN(a),u=n.length<=YO;return(0,ka.jsxs)("div",{className:"hb-card hb-heatmap",children:[e&&(0,ka.jsx)("div",{className:"hb-card-title",children:e}),(0,ka.jsxs)("div",{className:"hb-heat-grid",style:{gridTemplateColumns:`minmax(0, max-content) repeat(${n.length}, minmax(0, 1fr))`},role:"table","aria-label":e??"Heat map",children:[(0,ka.jsx)("span",{}),n.map((c,p)=>(0,ka.jsx)("span",{className:"hb-heat-col",role:"columnheader",children:c},p)),t.map((c,p)=>(0,ka.jsxs)(Ap.Fragment,{children:[(0,ka.jsx)("span",{className:"hb-heat-row",role:"rowheader",children:c}),n.map((d,h)=>{let f=a[p][h];return(0,ka.jsx)("button",{type:"button",className:"hb-heat-cell",style:{background:yN(f,s,o)},onClick:()=>l({row:p,col:h}),"aria-label":`${c}, ${d}: ${f===null?"no data":Np(f,r)}`,children:u&&f!==null?Np(f,r):""},h)})]},p))]}),i&&(0,ka.jsxs)("div",{className:"hb-heat-picked",children:[t[i.row]," \xB7 ",n[i.col],": ",(0,ka.jsx)("b",{children:Np(a[i.row][i.col],r)})]})]})}var wN=12;function SN(e,t){let n=kN(e.cols),a=kN(e.rows),r=Array.isArray(e.values)?e.values:[];if(!n.length||!a.length||!r.length)return t.drop("heatmap needs rows, cols and values");let o=U(n,wN,t,"cols"),i=[],l=[];if(a.forEach((c,p)=>{let d=r[p];if(!Array.isArray(d)){t.at("values").at(p).drop(`no values for row "${c}"`);return}if(d.length<o.length){t.at("values").at(p).drop(`row "${c}" has ${d.length} values, the heatmap has ${o.length} columns`);return}i.push(c),l.push(o.map((h,f)=>D(d[f])))}),!i.length)return t.drop("heatmap has no usable row");let s=U(i,wN,t,"rows"),u=l.slice(0,s.length);return _({type:"heatmap",title:L(e.title,80),rows:s,cols:o,values:u,unit:L(e.unit,12),scale:GO(e.scale,u)})}function kN(e){if(!Array.isArray(e))return[];let t=[];for(let n of e){let a=ar(n,24);a!==void 0&&t.push(a)}return t}function GO(e,t){return e==="sequential"||e==="diverging"?e:t.some(a=>a.some(r=>r!==null&&r<0))?"diverging":"sequential"}function TN(e,t,n,a){let r=Array.isArray(e.images)?e.images:Array.isArray(e.photos)?e.photos:[],o=[];return r.forEach((i,l)=>{let s=we(i?.url)??we(i?.src);if(!s){t.at("images").at(l).drop("photo needs an https url");return}o.push(_({url:s,caption:M([i.caption,i.alt,i.title],120),source:M([i.source,i.credit],60),...qe(i,t.at("images").at(l),n,a)}))}),o.length?_({type:"images",title:L(e.title,60),images:U(o,12,t,"photos")}):t.drop("images has no https photo")}var Cp=S(j(),1);var Pl=S(j(),1);var XO=new WeakMap;function NN(e,t,n="test"){XO.set(e,{state:t,origin:n})}var vg=S(N(),1);function qO(e,t){return`s:${((0,Pl.isValidElement)(e)?e.key:null)??t}`}function VO({child:e}){let t=(0,Pl.useRef)(null);return(0,Pl.useLayoutEffect)(()=>{let n=t.current;if(!n)return;let a=()=>NN(n,n.firstElementChild?"ready":"skipped","renderer");a();let r=new MutationObserver(a);return r.observe(n,{childList:!0}),()=>r.disconnect()},[]),(0,vg.jsx)("div",{ref:t,className:"hb-slot",style:{display:"contents"},children:e})}function jo(e){return(Array.isArray(e)?e:[e]).map((n,a)=>(0,vg.jsx)(VO,{child:n},qO(n,a)))}var vt=S(N(),1);function wg(e,t){return`c:${((0,Cp.isValidElement)(e)?e.key:null)??t}`}var KO=["badge","button","link"];function AN({kinds:e,children:t}){return(0,vt.jsx)("div",{className:"hb-row",children:t.map((n,a)=>(0,vt.jsx)("div",{className:KO.includes(e[a])?"hb-row-cell hb-row-cell-own":"hb-row-cell",children:n},wg(n,a)))})}function CN({children:e}){return(0,vt.jsx)("div",{className:"hb-grid",children:e.map((t,n)=>(0,vt.jsx)("div",{className:"hb-grid-cell",children:t},wg(t,n)))})}function EN({children:e}){return(0,vt.jsx)("div",{className:"hb-columns",children:e.map((t,n)=>(0,vt.jsx)("div",{className:"hb-column",children:t},wg(t,n)))})}function MN({title:e,collapsed:t,children:n}){let[a,r]=(0,Cp.useState)(!t);return t?(0,vt.jsxs)("div",{className:"hb-card hb-section",children:[(0,vt.jsxs)("button",{type:"button",className:"hb-section-toggle",onClick:()=>r(!a),"aria-expanded":a,children:[(0,vt.jsx)("span",{className:"hb-card-title",children:(0,vt.jsx)(Z,{text:e??""})}),(0,vt.jsx)("svg",{className:a?"hb-chevron hb-chevron-open":"hb-chevron",width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2.2",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:(0,vt.jsx)("path",{d:"M9 6l6 6-6 6"})})]}),a&&(0,vt.jsx)("div",{className:"hb-section-body hb-appear",children:jo(n)})]}):(0,vt.jsxs)("div",{className:"hb-card hb-section",children:[e&&(0,vt.jsx)("div",{className:"hb-card-title",children:(0,vt.jsx)(Z,{text:e})}),(0,vt.jsx)("div",{className:"hb-section-body",children:jo(n)})]})}var FO=["chart","timeline","images","table","section","grid","list","heatmap","flip","progress","streak","actions","tiles","checklist","calculator","form"],ZO=3,QO=6,PO=3;function Mu(e,t,n,a){let r=e.type,o=te([e.children,e.items,e.blocks,e.content])??[],l=n>(r==="section"||r==="columns"?0:1),s=l?n:n+1,u=[];if(o.forEach((d,h)=>{u.push(...a(d,t.at("children").at(h),s))}),!u.length)return t.drop(`${r} has no children it can draw`),[];let c=M([e.title,e.label],60);if(l)return t.drop(`${r} nested too deep; drawn in place`),r==="section"&&c?[{type:"heading",text:c},...u]:u;if(r==="section"){let d=e.collapsed===!0,h=c;return!h&&d&&(h="Details"),[_({type:"section",title:h,collapsed:d,children:u})]}if(r==="columns")return u.length===1?u:[{type:"columns",children:U(u,PO,t,"children")}];let p=u.find(d=>FO.includes(d.type));return r==="row"&&p?(t.drop(`a ${p.type} can't sit in a row; drawn as a stack`),u):u.length===1?u:r==="row"?(u=U(u,ZO,t,"children"),[{type:"row",children:u}]):(u=U(u,QO,t,"children"),[{type:"grid",children:u}])}var WO=6,JO=30,ez=999;function kg(e,t,n,a,r=!1){let o=te([e.tabs,e.items])??[],i=n>0||r,l=[];for(let s=0;s<o.length;s++){let u=tz(o[s],t.at("tabs").at(s),n,a);if(u&&(l.push(u),i))break}return l.length?i?(t.drop("tabs go at the top level only; first tab drawn in place"),l[0].children):l.length===1?(t.drop("tabs has only one tab; drawn in place"),l[0].children):[{type:"tabs",tabs:U(l,WO,t,"tabs")}]:(t.drop("tabs has no tab it can draw"),[])}function tz(e,t,n,a){if(!e||typeof e!="object"||Array.isArray(e))return t.drop("tab is not an object");let r=M([e.label,e.title],JO);if(!r)return t.drop("tab needs a label");let o=nz(te([e.children,e.items,e.blocks,e.content])??[],t,n,a);if(!o.length)return t.drop("tab has no children it can draw");let i=e.badge;return Number.isInteger(i)&&i>=1&&i<=ez?{label:r,children:o,badge:i}:{label:r,children:o}}function nz(e,t,n,a){let r=[];return e.forEach((o,i)=>{let l=t.at("children").at(i);n===0&&o?.type==="tabs"?r.push(...kg(o,l,0,a,!0)):r.push(...a(o,l,n))}),r}var Ri=S(j(),1);var Yr=S(N(),1);function az(e,t,n){return n==="ArrowRight"?(e+1)%t:n==="ArrowLeft"?(e-1+t)%t:e}function RN({labels:e,badges:t=[],panel:n}){let a=(0,Ri.useContext)(No),r=(0,Ri.useContext)(ir),[o,i]=ua({door:"identity",initial:()=>0,revive:p=>Number.isInteger(p)&&p>=0?p:null,stored:p=>p}),l=o<e.length?o:0,s=(0,Ri.useRef)([]),u=(0,Ri.useId)().replace(/[^a-zA-Z0-9]/g,"");return(0,Yr.jsxs)("div",{className:"hb-tabs",children:[(0,Yr.jsx)("div",{className:"hb-tab-bar",role:"tablist",onKeyDown:p=>{let d=az(l,e.length,p.key);d!==l&&(p.preventDefault(),i(d),s.current[d]?.focus())},children:e.map((p,d)=>(0,Yr.jsxs)("button",{type:"button",role:"tab",id:`${u}-tab-${d}`,"aria-controls":`${u}-panel`,"aria-selected":d===l,tabIndex:d===l?0:-1,className:d===l?"hb-tab hb-tab-on":"hb-tab",ref:h=>{s.current[d]=h},onClick:()=>i(d),"aria-label":t[d]?`${p}, ${t[d]} open`:void 0,children:[(0,Yr.jsx)(Z,{text:p}),t[d]?(0,Yr.jsx)("span",{className:"hb-tab-badge","aria-hidden":"true",children:t[d]}):null]},d))}),(0,Yr.jsx)("div",{className:"hb-tab-panel hb-appear",role:"tabpanel",id:`${u}-panel`,"aria-labelledby":`${u}-tab-${l}`,children:a===null?jo(n(l)):(0,Yr.jsx)(ir.Provider,{value:`${r}/${l}`,children:jo(n(l))})},l)]})}var Ru=S(j(),1);var BN=[1,3,8,4,6];function ON(e,t,n){return e.image&&!n?"image":e.icon?"icon":t||Sg(e.title)===null?"none":"initial"}function Sg(e){let t=e.match(/[\p{L}\p{N}]/u);return t?t[0].toLocaleUpperCase():null}function zN(e){let t=e.replaceAll("**","").split(" \xB7 ")[0].trim().toLowerCase(),n=0;for(let a of t)n=(n*31+a.codePointAt(0))%1000003;return`var(--hb-chart-${BN[n%BN.length]})`}var ce=S(N(),1);function _N({title:e,ranked:t,items:n,max:a}){let r=n.some(i=>i.bar!==void 0),o=a??Math.max(0,...n.map(i=>i.bar??0));return(0,ce.jsxs)("div",{className:r?"hb-card hb-list hb-list-bars":"hb-card hb-list",children:[e&&(0,ce.jsx)("div",{className:"hb-list-heading",children:(0,ce.jsx)(Z,{text:e})}),n.map((i,l)=>(0,ce.jsx)(rz,{item:i,rank:t?l+1:null,ceiling:o,id:`items.${l}`},l))]})}function rz({item:e,rank:t,ceiling:n,id:a}){let{send:r}=(0,Ru.useContext)(ue),{externalResources:o,chatActions:i}=(0,Ru.useContext)(J),l=Yt(),s=Xe({info:e.info,title:e.infoTitle??e.title,id:a}),[u,c]=(0,Ru.useState)(!1),p=ON(e,t!==null,u||!l),d=n>0?Math.max(0,Math.min(1,(e.bar??0)/n))*100:0,h=(0,ce.jsxs)(ce.Fragment,{children:[t!==null&&(0,ce.jsx)("span",{className:"hb-list-rank",children:t}),p==="image"&&(0,ce.jsx)("img",{className:"hb-list-photo",src:e.image,alt:"",loading:"lazy",referrerPolicy:"no-referrer",onError:()=>c(!0)}),p==="icon"&&e.icon&&(0,ce.jsx)("span",{className:"hb-list-icon",children:(0,ce.jsx)(fe,{name:e.icon,size:17,stroke:2.2})}),p==="initial"&&(0,ce.jsx)("span",{className:"hb-list-initial",style:{background:zN(e.title)},"aria-hidden":"true",children:Sg(e.title)}),(0,ce.jsxs)("span",{className:"hb-list-body",children:[(0,ce.jsx)("span",{className:"hb-list-title",children:(0,ce.jsx)(Z,{text:e.title})}),e.subtitle&&(0,ce.jsx)("span",{className:"hb-list-subtitle",children:(0,ce.jsx)(Z,{text:e.subtitle})})]}),(e.bar!==void 0||e.value)&&(0,ce.jsxs)("span",{className:"hb-list-tail",children:[e.bar!==void 0&&(0,ce.jsx)("span",{className:"hb-list-bar","aria-hidden":"true",children:(0,ce.jsx)("span",{className:"hb-list-bar-fill",style:{width:`${d}%`}})}),e.value&&(0,ce.jsx)("span",{className:"hb-list-value",children:(0,ce.jsx)(Z,{text:e.value})})]}),(e.run?i:o&&e.url)&&(0,ce.jsx)(oz,{})]});if(e.run||o&&e.url){let f=e.run,x=f?(0,ce.jsx)("button",{type:"button",className:"hb-list-row hb-list-link hb-list-button",title:i?f:"No chat here.",disabled:!i,onClick:i?()=>r(f):void 0,children:h}):(0,ce.jsx)("a",{className:"hb-list-row hb-list-link",href:e.url,target:"_blank",rel:"noreferrer",children:h});return s.has?(0,ce.jsxs)(ce.Fragment,{children:[(0,ce.jsxs)("div",{className:"hb-list-split",children:[x,s.mark]}),s.peek]}):(0,ce.jsxs)(ce.Fragment,{children:[x,s.peek]})}return(0,ce.jsxs)(ce.Fragment,{children:[(0,ce.jsxs)("div",{className:s.has?"hb-list-row hb-list-open":"hb-list-row",onClick:s.has?s.open:void 0,children:[h,s.mark]}),s.peek]})}function oz(){return(0,ce.jsx)("svg",{className:"hb-list-chevron",width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2.2",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:(0,ce.jsx)("path",{d:"M9 6l6 6-6 6"})})}var Ta=S(j(),1);var Ep=S(j(),1);function Mp(e,t){let n=e.getContext?.("2d");if(!n)return null;let a=window.devicePixelRatio||1,r=e.clientWidth,o=t??e.clientHeight;return e.width=Math.round(r*a),e.height=Math.round(o*a),n.setTransform(a,0,0,a,0,0),{ctx:n,width:r,height:o}}function Bi(e,t){let n=e.style.color;e.style.color=`var(${t})`;let a=getComputedStyle(e).color;return e.style.color=n,a}function Rp(){let[e,t]=(0,Ep.useState)(0);return(0,Ep.useEffect)(()=>{let n=()=>t(o=>o+1),a=typeof MutationObserver>"u"?null:new MutationObserver(n);a?.observe(document.documentElement,{attributes:!0,attributeFilter:["class","style","data-theme"]});let r=typeof window.matchMedia=="function"?window.matchMedia("(prefers-color-scheme: dark)"):null;return r?.addEventListener?.("change",n),()=>{a?.disconnect(),r?.removeEventListener?.("change",n)}},[]),e}var Sa={width:2.4,depth:1.5,thick:.16,gap:.34,open:.5,pull:.6};function iz([e,t,n],a,r){let o=e*Math.cos(a)+n*Math.sin(a),i=-e*Math.sin(a)+n*Math.cos(a);return{x:o,y:t*Math.cos(r)-i*Math.sin(r),depth:t*Math.sin(r)+i*Math.cos(r)}}function LN(e,t,n,a,r,o){let i=e*Sa.thick+(e-1)*Sa.gap+Sa.open,l=Math.hypot(Sa.width,Sa.depth+Sa.pull),s=Math.min(r*.6/l,o*.9/(i*Math.cos(a)+l*Math.sin(a))),u=r*.36,c=o/2,p=([x,v,g])=>{let m=iz([x,v-i/2,g],n,a);return{x:u+m.x*s,y:c-m.y*s}},d=Sa.width/2,h=Sa.depth/2,f=0;return Array.from({length:e},(x,v)=>{let g=(t[v]??0)*Sa.pull,m=Sa.open*(t[v]??0)/2,b=f+m,y=b+Sa.thick;f=y+Sa.gap+m;let w=(E,H)=>({corners:E.map(p),strength:H}),k=[],T=Math.sin(n)>0?-d:d;Math.sin(n)!==0&&k.push(w([[T,b,g-h],[T,b,g+h],[T,y,g+h],[T,y,g-h]],.62)),k.push(w([[-d,b,g+h],[d,b,g+h],[d,y,g+h],[-d,y,g+h]],.5));let B=w([[-d,y,g-h],[d,y,g-h],[d,y,g+h],[-d,y,g+h]],.22);k.push(B);let O=B.corners.reduce((E,H)=>H.x>E.x?H:E);return{faces:k,label:{x:O.x+12,y:O.y+2}}})}function lz(e,t,n){let a=!1;for(let r=0,o=e.length-1;r<e.length;o=r++){let i=e[r],l=e[o];i.y>n!=l.y>n&&t<(l.x-i.x)*(n-i.y)/(l.y-i.y)+i.x&&(a=!a)}return a}function DN(e,t,n){for(let a=e.length-1;a>=0;a--)if(e[a].faces.some(r=>lz(r.corners,t,n)))return a;return null}var We=S(N(),1),HN=40,sz=28,uz=30,cz=340,dz={blue:"--hb-chart-1",amber:"--hb-chart-2",green:"--hb-chart-3",violet:"--hb-chart-4",accent:"--hb-accent",grey:"--hb-muted"},$N=e=>e*Math.PI/180;function UN({title:e,caption:t,layers:n}){let a=(0,Ta.useRef)(null),r=(0,Ta.useRef)([]),o=(0,Ta.useRef)(null),[i,l]=(0,Ta.useState)(0),[s,u]=(0,Ta.useState)(sz),c=pz(i,n.length),p=Jt(a),d=Rp(),h=n[i],f=k=>l(Math.max(0,Math.min(n.length-1,k))),x=k=>u(T=>Math.max(-HN,Math.min(HN,T+k)));(0,Ta.useEffect)(()=>{let k=a.current,T=k&&Mp(k);!k||!T||(r.current=LN(n.length,c,$N(s),$N(uz),T.width,T.height),hz(T.ctx,k,T.width,T.height,r.current,n.map(B=>B.tone),n.map(B=>B.label),c))},[c,s,p,d,n]);function v(k){o.current={x:k.clientX,moved:0},k.currentTarget.setPointerCapture?.(k.pointerId)}function g(k){if(!o.current)return;let T=k.clientX-o.current.x;o.current={x:k.clientX,moved:o.current.moved+Math.abs(T)},x(T*.5)}function m(k){if(o.current&&o.current.moved<5){let T=k.currentTarget.getBoundingClientRect(),B=DN(r.current,k.clientX-T.left,k.clientY-T.top);B!==null&&f(B)}o.current=null}function b(k){let T={ArrowLeft:()=>x(-5),ArrowRight:()=>x(5),ArrowUp:()=>f(i+1),ArrowDown:()=>f(i-1)};T[k.key]&&(k.preventDefault(),k.stopPropagation(),T[k.key]())}function y(k){k.key!=="ArrowLeft"&&k.key!=="ArrowRight"||(k.preventDefault(),f(i+(k.key==="ArrowRight"?1:-1)))}let w=h.note?` ${h.note.replace(/\*\*/g,"")}`:"";return(0,We.jsxs)("div",{className:"hb-card hb-layers",children:[e&&(0,We.jsx)("div",{className:"hb-card-title",children:e}),(0,We.jsxs)("div",{className:"hb-layers-body",children:[(0,We.jsxs)("div",{className:"hb-layers-stage",children:[(0,We.jsx)("canvas",{ref:a,className:"hb-layers-canvas",tabIndex:0,role:"img","aria-label":`${e??"Layers"} in 3D, ${h.label} pulled out, ${i+1} of ${n.length}.${w}`,onPointerDown:v,onPointerMove:g,onPointerUp:m,onPointerCancel:()=>{o.current=null},onKeyDown:b}),(0,We.jsx)("p",{className:"hb-layers-hint",children:"Drag the drawing, or use \u2190 \u2192 on it, to turn it; \u2191 \u2193 change the slab."}),t&&(0,We.jsx)("p",{className:"hb-layers-caption",children:t})]}),(0,We.jsxs)("div",{className:"hb-layers-side",onKeyDown:y,children:[(0,We.jsxs)("div",{className:"hb-steps-head",children:[(0,We.jsx)("div",{className:"hb-steps-title",children:h.label}),(0,We.jsx)("span",{className:"hb-steps-place",children:`${i+1} of ${n.length}`})]}),(0,We.jsx)("div",{className:"hb-steps-body","aria-live":"polite",children:h.note&&(0,We.jsx)("p",{className:"hb-steps-text",children:(0,We.jsx)(Z,{text:h.note})})}),(0,We.jsx)("div",{className:"hb-steps-foot",children:(0,We.jsxs)("div",{className:"hb-steps-moves",children:[(0,We.jsx)("button",{type:"button",className:"hb-pill",disabled:i===0,onClick:()=>f(i-1),children:"Back"}),(0,We.jsx)("button",{type:"button",className:"hb-pill hb-pill-solid",disabled:i===n.length-1,onClick:()=>f(i+1),children:"Next"})]})}),(0,We.jsx)("ol",{className:"hb-layers-list","aria-label":"Slabs",children:n.map((k,T)=>(0,We.jsx)("li",{children:(0,We.jsx)("button",{type:"button",className:"hb-layers-slab","aria-pressed":T===i,onClick:()=>f(T),children:k.label})},T))})]})]})]})}function pz(e,t){let[n,a]=(0,Ta.useState)(()=>Array.from({length:t},(o,i)=>i===e?1:0)),r=(0,Ta.useRef)(n);return r.current=n,(0,Ta.useEffect)(()=>{let o=Array.from({length:t},(u,c)=>c===e?1:0);if(Ql()||typeof requestAnimationFrame!="function")return a(o);let i=r.current,l=performance.now(),s=requestAnimationFrame(function u(c){let p=Math.min(1,(c-l)/cz),d=p<.5?2*p*p:1-(-2*p+2)**2/2;a(o.map((h,f)=>(i[f]??0)+(h-(i[f]??0))*d)),p<1&&(s=requestAnimationFrame(u))});return()=>cancelAnimationFrame(s)},[e,t]),n}function hz(e,t,n,a,r,o,i,l){let s=Bi(t,"--hb-surface"),u=Bi(t,"--hb-ink"),c=Bi(t,"--hb-accent"),p=getComputedStyle(t).fontFamily||"system-ui";e.clearRect(0,0,n,a),e.lineWidth=1,e.textBaseline="middle",r.forEach((d,h)=>{let f=(l[h]??0)>.5,x=f?c:Bi(t,dz[o[h]]);d.faces.forEach((v,g)=>{let m=g===d.faces.length-1;e.beginPath(),v.corners.forEach((b,y)=>y?e.lineTo(b.x,b.y):e.moveTo(b.x,b.y)),e.closePath(),e.shadowColor=c,e.shadowBlur=f&&m?18*(l[h]??0):0,e.globalAlpha=1,e.fillStyle=s,e.fill(),e.shadowBlur=0,e.globalAlpha=m&&f?.45:v.strength,e.fillStyle=x,e.fill(),e.globalAlpha=.28,e.strokeStyle=u,e.stroke()}),e.globalAlpha=f?1:.65,e.fillStyle=f?c:u,e.font=`${f?700:600} 12.5px ${p}`,e.fillText(i[h],d.label.x,d.label.y)}),e.globalAlpha=1}var fz=["blue","amber","green","violet","accent","grey"];function jN(e,t){let n=[];return(te([e.layers,e.levels])??[]).forEach((a,r)=>{let o=M([a?.label,a?.title,a?.name],24);if(!o)return t.at("layers").at(r).drop("layer needs a label");let i=fz.includes(a.tone)?a.tone:"blue";n.push(_({label:o,tone:i,note:M([a.note,a.text,a.description],280)}))}),n.length<2?t.drop("layers needs at least 2 slabs"):_({type:"layers",title:L(e.title,80),caption:L(e.caption,200),layers:U(n,12,t,"layers")})}var bz=12;function IN(e,t,n,a){let r=te([e.items,e.rows]);if(!r)return t.drop("list needs items");let o=[];if(r.forEach((s,u)=>{let c=mz(s);if(!c){t.at("items").at(u).drop("row has no title");return}if(ze(c.run)){t.at("items").at(u).drop(fn);return}o.push({...c,...qe(s,t.at("items").at(u),n,a)})}),!o.length)return t.drop("list has no row with a title");let i=e.ranked===!0||e.numbered===!0,l=typeof e.max=="number"&&isFinite(e.max)&&e.max>0?e.max:void 0;return _({type:"list",title:M([e.title],60),ranked:i,max:l,items:U(o,bz,t,"rows")})}function mz(e){if(typeof e=="string"){let o=M([e],80);return o?{title:o}:null}if(!e||typeof e!="object")return null;let t=M([e.title,e.name,e.label],80),n=t??M([e.text],160);if(!n)return null;let a=t?e.text:void 0,r=typeof e.bar=="number"&&isFinite(e.bar)&&e.bar>=0?e.bar:void 0;return _({title:n,subtitle:Ke([e.subtitle,e.description,e.detail,e.note,a],160),value:gz(e,r),bar:r,icon:So(e.icon),image:we(e.image),run:M([e.run],300),url:we(e.url)})}function gz(e,t){for(let n of["value","price","rating","score","meta","badge"]){if(!(n in e))continue;if(e[n]===null)return"\u2013";let a=zr([e[n]],30);if(a!==void 0)return a}return t===void 0?void 0:zr([t],30)}var Q=S(N(),1);function xz(e,t,n){if(e===null||t===null)return 0;if(!n.length)return Math.max(0,Math.min(1,e/t));if(e<=n[0].at)return 0;for(let a=1;a<n.length;a++)if(e<n[a].at)return(a-1+(e-n[a-1].at)/(n[a].at-n[a-1].at))/(n.length-1);return 1}function yz(e,t,n){let a=e===null?"no data":C(e,n);if(t===null)return e===null?"no data / no data":`${a} / no data`;let r=C(t),o=C(t,n);return!n||o!==r&&o!==`${r} ${n}`?`${a} / ${o}`:`${e===null?a:C(e)} / ${r} ${n}`}function vz(e,t){return e===null||t===null?0:Math.round(Math.max(0,Math.min(1,e/t))*100)}function wz(e,t,n="good",a=1/0){if(e===null)return n;let r=t.filter(l=>l.tone!==void 0).sort((l,s)=>l.at-s.at);if(!r.length)return n;let o=0,i;for(let l of r){let s=Math.min(l.at,a);if(!(s<=o)){if(e<=s)return l.tone;o=s,i=l.tone}}return i??n}var Jl=(e,t)=>e===null||t===null?0:Math.max(0,Math.min(1,e/t)),Oi=e=>`${Math.round(e*1e4)/100}%`;function kz(e,t){let n=[],a=0;for(let r of[...e].sort((o,i)=>o.at-i.at)){if(!r.tone)continue;let o=Math.max(a,Jl(r.at,t));o>a&&n.push({from:a,to:o,tone:r.tone}),a=o}return n}function XN({title:e,value:t,goal:n,unit:a,steps:r,shape:o="line",show_percent:i,tone:l,thresholds:s=[],segments:u=[]}){let c=s.length?s:[],p=c.length?[]:r,d=o==="circle"||o==="dashboard",h=d?Jl(t,n):xz(t,n,p),f=vz(t,n),x=wz(t,c,l??"good",n??1/0);return(0,Q.jsxs)("div",{className:`hb-card hb-progress hb-progress-tone-${x}`,children:[(0,Q.jsxs)("div",{className:"hb-progress-head",children:[(0,Q.jsx)("span",{className:"hb-progress-icon",children:(0,Q.jsx)(fe,{name:"trophy",size:19,stroke:2.2})}),(0,Q.jsx)("span",{className:"hb-card-title",children:e}),(0,Q.jsxs)("span",{className:"hb-progress-amount",children:[(0,Q.jsx)(fe,{name:"flame",size:15,stroke:2.2}),yz(t,n,a)]}),i&&!d&&(0,Q.jsxs)("span",{className:"hb-progress-pct",children:[f,"%"]})]}),d?(0,Q.jsx)(Ez,{shape:o,share:h,percent:i?f:null,marks:c,segments:u,goal:n}):u.length?(0,Q.jsx)(Nz,{segments:u,goal:n,unit:a}):p.length?(0,Q.jsx)(Az,{steps:p,value:t,share:h,unit:a}):(0,Q.jsx)(Sz,{share:h,marks:c,goal:n,unit:a})]})}function Sz({share:e,marks:t,goal:n,unit:a}){let r=kz(t,n),o=`hb-progress-track${t.length?" hb-progress-track-zoned":""}`,i=(0,Q.jsxs)(Q.Fragment,{children:[(0,Q.jsxs)("div",{className:o,children:[r.map((l,s)=>(0,Q.jsx)("span",{className:`hb-progress-band hb-progress-band-${l.tone}`,style:{left:Oi(l.from),width:Oi(l.to-l.from)}},s)),(0,Q.jsx)("span",{className:"hb-progress-fill",style:{width:Oi(e)}})]}),t.map((l,s)=>(0,Q.jsx)("span",{className:"hb-progress-mark",style:{left:Oi(Jl(l.at,n))}},s)),(0,Q.jsx)(Tz,{marks:t,goal:n,unit:a})]});return t.length?(0,Q.jsx)("div",{className:"hb-progress-line",children:i}):i}function Tz({marks:e,goal:t,unit:n}){let a=e.filter(r=>r.label!==void 0);return a.length?(0,Q.jsx)("div",{className:"hb-progress-mark-labels",children:a.map((r,o)=>(0,Q.jsx)("span",{style:{left:Oi(Math.min(.96,Math.max(.04,Jl(r.at,t))))},children:typeof r.label=="number"?C(r.label,n):r.label},o))}):null}function Nz({segments:e,goal:t,unit:n}){let a=0,r=e.map((o,i)=>{let l=a;return a=Math.min(1,a+(t===null?0:Math.max(0,o.value/t))),{key:i,left:l,width:a-l,label:o.label,value:o.value,tone:o.tone??"good"}});return(0,Q.jsxs)(Q.Fragment,{children:[(0,Q.jsx)("div",{className:"hb-progress-track hb-progress-track-zoned hb-progress-track-parts",children:r.filter(o=>o.width>0).map(o=>(0,Q.jsx)("span",{className:`hb-progress-seg hb-progress-seg-${o.tone}`,style:{left:Oi(o.left),width:Oi(o.width)}},o.key))}),r.some(o=>o.label)&&(0,Q.jsx)("div",{className:"hb-legend",children:r.filter(o=>o.label).map(o=>(0,Q.jsxs)("span",{className:"hb-legend-item",children:[(0,Q.jsx)("i",{className:`hb-legend-dot hb-progress-dot-${o.tone}`}),o.label,(0,Q.jsx)("span",{className:"hb-legend-value",children:C(o.value,n)})]},o.key))})]})}function Az({steps:e,value:t,share:n,unit:a}){let r=e.length,o=`${50/r}%`,i=(r-1)/r*100;return(0,Q.jsxs)(Q.Fragment,{children:[(0,Q.jsxs)("div",{className:"hb-progress-nodes",children:[(0,Q.jsx)("span",{className:"hb-progress-track hb-progress-track-steps",style:{left:o,right:o}}),(0,Q.jsx)("span",{className:"hb-progress-fill hb-progress-fill-steps",style:{left:o,width:`${i*n}%`}}),e.map((l,s)=>{let u=t!==null&&t>=l.at;return(0,Q.jsx)("span",{className:u?"hb-progress-node hb-progress-node-done":"hb-progress-node",style:{left:`${(s+.5)/r*100}%`},children:(0,Q.jsx)(fe,{name:u?"check":"lock",size:12,stroke:2.6})},s)})]}),(0,Q.jsx)("div",{className:"hb-progress-labels",style:{gridTemplateColumns:`repeat(${r}, minmax(0, 1fr))`},children:e.map((l,s)=>(0,Q.jsx)("span",{children:typeof l.label=="number"?C(l.label,a):l.label},s))})]})}var Wl=50;function YN(e,t,n){let o=((n==="dashboard"?-135:0)+(n==="dashboard"?270:360)*e)*Math.PI/180;return[60+t*Math.sin(o),60-t*Math.cos(o)]}function Cz(e){return 2*Math.PI*Wl*(e==="dashboard"?270/360:1)}function GN(e){return`rotate(${e==="dashboard"?135:-90} 60 60)`}function Ez({shape:e,share:t,percent:n,marks:a,segments:r,goal:o}){let i=Cz(e),l=e==="dashboard"?(0,Q.jsx)("path",{className:"hb-progress-ring-track",d:"M 25 95 A 50 50 0 1 1 95 95"}):(0,Q.jsx)("circle",{className:"hb-progress-ring-track",cx:"60",cy:"60",r:Wl}),s=0,u=r.map(c=>{let p=s;return s=Math.min(1,s+(o===null?0:Math.max(0,c.value/o))),{from:p,to:s,tone:c.tone??"good"}});return(0,Q.jsxs)("div",{className:`hb-progress-ring${e==="dashboard"?" hb-progress-ring-dash":""}`,children:[(0,Q.jsxs)("svg",{viewBox:"0 0 120 120","aria-hidden":"true",children:[l,u.length?u.filter(c=>c.to>c.from).map((c,p)=>(0,Q.jsx)("circle",{className:`hb-progress-ring-fill hb-progress-ring-${c.tone}`,cx:"60",cy:"60",r:Wl,transform:GN(e),strokeDasharray:`${i*(c.to-c.from)} ${i}`,strokeDashoffset:-i*c.from},p)):(0,Q.jsx)("circle",{className:"hb-progress-ring-fill",cx:"60",cy:"60",r:Wl,transform:GN(e),strokeDasharray:`${i*t} ${i}`}),a.map((c,p)=>{let[d,h]=YN(Jl(c.at,o),Wl-9,e),[f,x]=YN(Jl(c.at,o),Wl+9,e);return(0,Q.jsx)("line",{className:"hb-progress-ring-mark",x1:d,y1:h,x2:f,y2:x},p)})]}),n!==null&&(0,Q.jsxs)("span",{className:"hb-progress-ring-pct",children:[n,"%"]})]})}var Mz={good:"good",success:"good",positive:"good",ok:"good",warn:"warn",warning:"warn",caution:"warn",bad:"bad",danger:"bad",negative:"bad",error:"bad"},Rz={line:"line",bar:"line",circle:"circle",ring:"circle",dashboard:"dashboard",gauge:"dashboard"};function Tg(e){return typeof e=="string"?Mz[e.toLowerCase()]:void 0}function Bz(e){return typeof e=="string"?Rz[e.toLowerCase()]:void 0}function Oz(e,t){let n=L(e?.label,28)??D(e?.label),a=D(e?.at);return n==null||a===null?t.drop("checkpoint needs a label and a number `at`"):{label:n,at:a}}function zz(e,t){let n=D(e?.at);if(n===null)return t.drop("threshold needs a number `at`");let a=L(e?.label,28)??D(e?.label);return _({at:n,label:a===null?void 0:a,tone:Tg(e?.tone)})}function _z(e,t){let n=D(e?.value);return n===null||n<0?t.drop("segment needs a number `value` of 0 or more"):_({value:n,label:L(e?.label,28),tone:Tg(e?.tone)})}function qN(e,t){let n=L(e.title,40);if(!n)return t.drop("progress needs a title");let a=D(e.value);if(a===null&&e.value!==null)return t.drop("progress needs a numeric value");let r=D(e.goal);if(r===null&&e.goal!==null||r!==null&&r<=0)return t.drop("progress needs a goal above 0");let o=[];(Array.isArray(e.thresholds)?e.thresholds:[]).forEach((p,d)=>{let h=zz(p,t.at("thresholds").at(d));h&&o.push(h)}),o.sort((p,d)=>p.at-d.at);let l=[],s=Array.isArray(e.steps)?e.steps:[];o.length&&s.length?t.at("steps").drop("thresholds replace steps"):(s.forEach((p,d)=>{let h=Oz(p,t.at("steps").at(d));h&&l.push(h)}),l.sort((p,d)=>p.at-d.at));let u=[];return(Array.isArray(e.segments)?e.segments:[]).forEach((p,d)=>{let h=_z(p,t.at("segments").at(d));h&&u.push(h)}),_({type:"progress",title:n,value:a,goal:r,unit:L(e.unit,12),shape:Bz(e.shape),show_percent:e.show_percent===!0?!0:void 0,tone:Tg(e.tone),steps:U(l,6,t,"checkpoints"),thresholds:o.length?U(o,6,t,"thresholds"):void 0,segments:u.length?U(u,5,t,"segments"):void 0})}var VN=/^[A-Za-z_][A-Za-z0-9_]{0,23}$/,Lz=4,Dz=8,Hz=3,$z=1e3,Uz=60,jz=10;function KN(e,t){let n=Iz(e.t);if(!n)return t.drop("t needs a name (not a helper's) and to above 0");let a=new Set([n.name]),r=[],o=e.values&&typeof e.values=="object"&&!Array.isArray(e.values)?e.values:{};for(let[c,p]of Object.entries(o)){let d=D(p);if(!VN.test(c)||Ao(c)||a.has(c)||d===null){t.at("values").drop(`value "${c}" left out: a new name and a number, please`);continue}a.add(c),r.push([c,d])}let i=[];(te([e.inputs,e.sliders])??[]).forEach((c,p)=>{let d=Em(c,t.at("inputs").at(p));if(d){if(a.has(d.id))return t.at("inputs").at(p).drop(`name "${d.id}" is used twice`);a.add(d.id),i.push(d)}});let l=e.view&&typeof e.view=="object"?e.view:{},s=[];if((te([l.piles,l.series,e.piles,e.series])??[]).forEach((c,p)=>{let d=Yz(c,a,t.at("view").at("piles").at(p));d&&s.push(d)}),!s.length)return t.drop("simulate has no pile it can work out");let u=D(l.per);return _({type:"simulate",title:M([e.title],80),t:n,inputs:U(i,Lz,t,"inputs"),values:U(r,Dz,t,"values"),view:l.kind==="chart"?"chart":"dots",per:u!==null&&u>0?u:void 0,start:L(l.start,40),piles:U(s,Hz,t,"piles"),unit:L(e.unit,12),source:L(e.source,120)})}function Iz(e){if(!e||typeof e!="object")return null;let t=L(e.name,24),n=D(e.to);if(!t||!VN.test(t)||Ao(t)||n===null||n<=0)return null;let a=D(e.step),r=Math.max(a!==null&&a>0?a:1,n/$z),o=D(e.speed),i=o!==null&&o>0?Math.min(Uz,n/o):jz;return _({name:t,to:n,step:r,unit:L(e.unit,12),seconds:i})}function Yz(e,t,n){let a=M([e?.name,e?.label],40),r=M([e?.formula,e?.expr],300);if(!a||!r)return n.drop("pile needs a name and a formula");try{let o=lr(sr(r)).filter(i=>!t.has(i));if(o.length)return n.drop(`formula uses ${o.join(", ")}, which nothing gives`)}catch(o){return n.drop(`formula can't be read (${o.message})`)}return _({name:a,formula:r,adds:M([e.adds],40)})}var on=S(j(),1);var Bu=S(j(),1);function Ng(e,t){return Math.round(Math.floor(e/t+1e-9)*t*1e9)/1e9}function FN(e,t){let n=[];for(let a=0;a*t<=e+1e-9;a++)n.push(Ng(a*t,t));return n}function Bp(e){let t=10**Math.floor(Math.log10(e)),n=e/t;return(n<=1+1e-9?1:n<=2?2:n<=5?5:10)*t}function ZN(e,t){return t>0?e!==void 0&&t/e<=600?e:Bp(t/(e===void 0?150:600)):e??1}function QN(e,t,n,a){let o=[t,...n.slice(0,a+1)].findIndex(i=>e<i);return o<0?a+1:o}var rn=S(N(),1),Gz=280,Xz=14;function PN({piles:e,amounts:t,start:n,per:a,most:r,playing:o,unit:i,label:l}){let s=t.map(p=>Math.max(0,Math.round((p??0)/a))),u=Math.max(0,Math.round(n/a)),c=Math.max(1,...r.map(p=>Math.round(p/a)));return(0,rn.jsxs)(rn.Fragment,{children:[(0,rn.jsx)("div",{className:"hb-sim-piles",children:e.map((p,d)=>(0,rn.jsx)(qz,{k:d,name:p.name,amount:t[d],counts:s,startDots:u,tallest:c,playing:o,unit:i},d))}),(0,rn.jsxs)("div",{className:"hb-legend",children:[(0,rn.jsxs)("span",{className:"hb-legend-item",children:[(0,rn.jsx)("i",{className:"hb-legend-dot",style:{background:oe(0)}}),`${l??"Start"} (a dot is ${C(a,i,{full:!0})})`]}),e.map((p,d)=>(0,rn.jsxs)("span",{className:"hb-legend-item",children:[(0,rn.jsx)("i",{className:"hb-legend-dot",style:{background:oe(d+1)}}),p.adds??p.name]},d))]})]})}function qz({k:e,name:t,amount:n,counts:a,startDots:r,tallest:o,playing:i,unit:l}){let s=(0,Bu.useRef)(null),u=(0,Bu.useRef)([]),c=Jt(s),p=Rp(),d=a[e],h=Math.max(20,Math.floor(c/Xz)),f=c/h,x=Math.ceil(o/h)*f,v=n===null?"\u2013":C(n,l,{full:!0});return(0,Bu.useEffect)(()=>{let g=s.current;if(!g)return;let m=i&&!Ql(),b=0,y=()=>{let w=Mp(g,x);if(!w)return;let k=performance.now(),T=[1,2,3,4].map(O=>Bi(g,`--hb-chart-${O}`));for(u.current.length=Math.min(u.current.length,d);u.current.length<d;)u.current.push(m?k:0);let B=!1;w.ctx.clearRect(0,0,w.width,w.height);for(let O=0;O<d;O++){let E=Math.min(1,(k-u.current[O])/Gz);E<1&&(B=!0),w.ctx.fillStyle=T[QN(O,r,a,e)],w.ctx.beginPath(),w.ctx.arc(O%h*f+f/2,w.height-(Math.floor(O/h)*f+f/2),f*.38*E,0,Math.PI*2),w.ctx.fill()}B&&(b=requestAnimationFrame(y))};return y(),()=>cancelAnimationFrame(b)},[d,a.join(),r,c,x,p]),(0,rn.jsxs)("div",{className:"hb-sim-pile",children:[(0,rn.jsx)("div",{className:"hb-sim-pile-name",children:t}),(0,rn.jsx)("div",{className:"hb-sim-amount",children:v}),(0,rn.jsx)("canvas",{ref:s,className:"hb-sim-canvas",style:{height:x},role:"img","aria-label":`${t}: ${v}, ${d} dots`})]})}var JN=S(j(),1);var wn=S(N(),1),Ou=220,Gr={left:52,right:12,top:10,bottom:22};function e4({piles:e,lines:t,times:n,index:a,unit:r}){let o=(0,JN.useRef)(null),i=Jt(o),l=n[n.length-1],s=Math.max(1e-9,...t.flat().map(m=>m??0)),u=Bp(s/4),c=Math.ceil(s/u)*u,p=Bp(l/5),d=m=>Gr.left+m/l*(i-Gr.left-Gr.right),h=m=>Ou-Gr.bottom-m/c*(Ou-Gr.top-Gr.bottom),f=Array.from({length:Math.round(c/u)+1},(m,b)=>b*u),x=Array.from({length:Math.floor(l/p+1e-9)+1},(m,b)=>b*p),v=n[a],g=e.map((m,b)=>`${m.name} ${WN(t[b][a],r)}`).join(", ");return(0,wn.jsxs)("div",{ref:o,className:"hb-sim-chart",children:[(0,wn.jsxs)("svg",{width:"100%",height:Ou,viewBox:`0 0 ${i} ${Ou}`,role:"img","aria-label":`Line chart at ${C(v)}: ${g}`,children:[f.map(m=>(0,wn.jsxs)("g",{children:[(0,wn.jsx)("line",{x1:Gr.left,x2:i-Gr.right,y1:h(m),y2:h(m),className:"hb-sim-grid"}),(0,wn.jsx)("text",{x:Gr.left-6,y:h(m)+4,textAnchor:"end",children:C(m,r)})]},m)),x.map(m=>(0,wn.jsx)("text",{x:d(m),y:Ou-6,textAnchor:"middle",children:C(m)},m)),e.map((m,b)=>{let y=Eo(t[b].slice(0,a+1).map((k,T)=>k===null?null:[d(n[T]),h(k)])),w=t[b][a];return(0,wn.jsxs)("g",{style:{color:oe(b+1)},children:[y.map((k,T)=>(0,wn.jsx)("polyline",{points:k.pts.map(([B,O])=>`${B.toFixed(1)},${O.toFixed(1)}`).join(" "),className:"hb-sim-line"},T)),w!==null&&(0,wn.jsx)("circle",{cx:d(v),cy:h(w),r:4.5,className:"hb-sim-point"})]},b)})]}),(0,wn.jsx)("div",{className:"hb-legend",children:e.map((m,b)=>(0,wn.jsxs)("span",{className:"hb-legend-item",children:[(0,wn.jsx)("i",{className:"hb-legend-dot",style:{background:oe(b+1)}}),m.name,(0,wn.jsx)("span",{className:"hb-legend-value",children:WN(t[b][a],r)})]},b))})]})}function WN(e,t){return e==null?"\u2013":C(e,t,{full:!0})}var rt=S(N(),1);function n4(e){let{title:t,t:n,inputs:a,values:r,piles:o,unit:i,source:l}=e,s=(0,on.useRef)(null),u=(0,on.useRef)(n.to),[c,p]=ua({door:"identity",initial:()=>Object.fromEntries(a.map(A=>[A.id,A.value])),revive:A=>{if(!A||typeof A!="object"||Array.isArray(A))return null;let Y=new Set(a.map(je=>je.id)),xe={};for(let[je,I]of Object.entries(A))Y.has(je)&&typeof I=="number"&&isFinite(I)&&(xe[je]=I);return xe},stored:A=>A}),d=(0,on.useMemo)(()=>new Map(Object.entries(c)),[c]),[h,f]=ua({door:"identity",field:"~view",initial:()=>e.view,revive:A=>A==="dots"||A==="chart"?A:null,stored:A=>A}),[x,v]=(0,on.useState)(n.to),[g,m]=(0,on.useState)(!1),b=(0,on.useMemo)(()=>o.map(A=>sr(A.formula)),[o]),y=(0,on.useMemo)(()=>new Map([...r,...d]),[r,d]),w=(0,on.useMemo)(()=>FN(n.to,n.step),[n]),k=(0,on.useMemo)(()=>t4(b,y,n.name,w),[b,y,n.name,w]),T=(0,on.useMemo)(()=>{let A=new Map([...r,...a.map(xe=>[xe.id,xe.max])]),Y=t4(b,A,n.name,[n.to]);return b.map((xe,je)=>Math.max(0,Y[je][0]??0,...k[je].map(I=>I??0)))},[b,r,a,k,n]),B=ZN(e.per,T.reduce((A,Y)=>A+Y,0)),O=Math.round(x/n.step),E=k.map(A=>A[O]??null);Kz(g,()=>m(!1),u,n,v),Fz(s,g,()=>m(!1));function H(){if(g)return m(!1);u.current>=n.to&&(u.current=0,v(0)),m(!0)}function $(A){m(!1),u.current=A,v(A)}return(0,rt.jsxs)("div",{ref:s,className:"hb-card hb-sim",children:[(0,rt.jsxs)("div",{className:"hb-sim-head",children:[t&&(0,rt.jsx)("div",{className:"hb-card-title",children:(0,rt.jsx)(Z,{text:t})}),(0,rt.jsxs)("div",{className:"hb-sim-switch",role:"group","aria-label":"View",children:[(0,rt.jsx)("button",{type:"button","aria-pressed":h==="dots",onClick:()=>f("dots"),children:"Dots"}),(0,rt.jsx)("button",{type:"button","aria-pressed":h==="chart",onClick:()=>f("chart"),children:"Line chart"})]})]}),(0,rt.jsxs)("div",{className:"hb-sim-controls",children:[(0,rt.jsxs)("button",{type:"button",className:"hb-pill hb-pill-solid hb-sim-play",onClick:H,children:[(0,rt.jsx)("svg",{width:"14",height:"14",viewBox:"0 0 24 24","aria-hidden":"true",fill:"currentColor",children:(0,rt.jsx)("path",{d:g?"M7 5h3.5v14H7zM13.5 5H17v14h-3.5z":"M8 5.5v13l10.5-6.5z"})}),g?"Pause":"Play"]}),(0,rt.jsxs)("label",{className:"hb-calc-slider hb-sim-time",children:[(0,rt.jsxs)("span",{className:"hb-calc-head",children:[(0,rt.jsx)("span",{className:"hb-calc-label",children:n.unit?Vz(n.unit):n.name}),(0,rt.jsx)("span",{className:"hb-calc-value",children:`${C(x)} of ${C(n.to)}`})]}),(0,rt.jsx)("input",{type:"range",className:"hb-range",min:0,max:n.to,step:n.step,value:x,"aria-label":n.unit??n.name,onChange:A=>$(Number(A.target.value))})]}),a.map(A=>(0,rt.jsx)(Cm,{input:A,value:d.get(A.id)??A.value,onMove:Y=>p({...c,[A.id]:Y})},A.id))]}),h==="dots"?(0,rt.jsx)(PN,{piles:o,amounts:E,start:k[0][0]??0,per:B,most:T,playing:g,unit:i,label:e.start}):(0,rt.jsx)(e4,{piles:o,lines:k,times:w,index:O,unit:i}),l&&(0,rt.jsx)(ql,{text:l})]})}function Vz(e){return e.charAt(0).toUpperCase()+e.slice(1)}function t4(e,t,n,a){let r=Yd(pm);return e.map(o=>a.map(i=>bi(o,new Map(t).set(n,i),r)))}function Kz(e,t,n,a,r){(0,on.useEffect)(()=>{if(!e)return;let o=performance.now(),i=requestAnimationFrame(function l(s){if(n.current=Math.min(a.to,n.current+(s-o)/1e3*(a.to/a.seconds)),o=s,r(Ng(n.current,a.step)),n.current>=a.to)return t();i=requestAnimationFrame(l)});return()=>cancelAnimationFrame(i)},[e])}function Fz(e,t,n){(0,on.useEffect)(()=>{if(!t||!e.current||typeof IntersectionObserver>"u")return;let a=new IntersectionObserver(([r])=>{r.isIntersecting||n()});return a.observe(e.current),()=>a.disconnect()},[t])}function a4(e,t){let n=te([e.items,e.steps])??[],a=[];return n.forEach((r,o)=>{let i=M([r?.title,r?.label],80);if(!i){t.at("items").at(o).drop("step needs a title");return}let l=D(r.tick);a.push(_({title:i,text:M([r.text,r.body,r.description],600),node:To(r.node),image:we(r.image),holds:Zz(r.holds,t.at("items").at(o).at("holds")),send:r.send===!0?!0:void 0,tick:l!==null&&Number.isInteger(l)&&l>=1&&l<=20?l:void 0}))}),a.length?_({type:"steps",title:L(e.title,80),for:To(e.for)??To(e.flow),items:U(a,12,t,"steps")}):t.drop("steps has no titled step")}function Zz(e,t){if(!e||typeof e!="object"||Array.isArray(e))return;let n={};for(let[a,r]of Object.entries(e).slice(0,10)){let o=To(a),i=o===void 0?void 0:bg(r,t.at(o));o!==void 0&&i!==void 0&&(n[o]=i)}return Object.keys(n).length?n:void 0}var Io=S(j(),1);var Vt=S(N(),1);function r4({title:e,for:t,items:n}){let a=Yt(),[r,o]=(0,Io.useState)(0),[i,l]=(0,Io.useState)(()=>new Set),s=sk(),u=(0,Io.useRef)(null),c=n[r],p=f=>o(Math.max(0,Math.min(n.length-1,f)));(0,Io.useEffect)(()=>{t!==void 0&&s(t,{steps:n,at:r,from:u.current}),u.current=r},[t,n,r,s]),(0,Io.useEffect)(()=>()=>{t!==void 0&&s(t,void 0)},[t,s]);function d(f){if(f.key==="ArrowRight")p(r+1);else if(f.key==="ArrowLeft")p(r-1);else return;f.preventDefault()}let h=a&&c.image&&!i.has(r)?c.image:void 0;return(0,Vt.jsxs)("div",{className:"hb-card hb-steps",role:"group","aria-label":e??"Steps",onKeyDown:d,children:[(0,Vt.jsxs)("div",{className:"hb-steps-head",children:[e&&(0,Vt.jsx)("div",{className:"hb-card-title",children:e}),(0,Vt.jsx)("span",{className:"hb-steps-place",children:`${r+1} of ${n.length}`})]}),(0,Vt.jsxs)("div",{className:"hb-steps-body","aria-live":"polite",children:[(0,Vt.jsx)("div",{className:"hb-steps-title",children:c.title}),c.text&&(0,Vt.jsx)("p",{className:"hb-steps-text",children:(0,Vt.jsx)(Z,{text:c.text})}),h&&(0,Vt.jsx)("img",{className:"hb-steps-photo",src:h,alt:"",loading:"lazy",referrerPolicy:"no-referrer",onError:()=>l(f=>new Set(f).add(r))},r)]}),(0,Vt.jsxs)("div",{className:"hb-steps-foot",children:[(0,Vt.jsx)("div",{className:"hb-steps-dots",children:n.map((f,x)=>(0,Vt.jsx)("button",{type:"button",className:x===r?"hb-steps-dot hb-steps-dot-on":"hb-steps-dot","aria-label":`Step ${x+1}: ${f.title}`,"aria-current":x===r?"step":void 0,onClick:()=>p(x)},x))}),(0,Vt.jsxs)("div",{className:"hb-steps-moves",children:[(0,Vt.jsx)("button",{type:"button",className:"hb-pill",disabled:r===0,onClick:()=>p(r-1),children:"Back"}),(0,Vt.jsx)("button",{type:"button",className:"hb-pill hb-pill-solid",disabled:r===n.length-1,onClick:()=>p(r+1),children:"Next"})]})]})]})}function o4(e,t){let n=D(e.count);if(n===null)return t.drop("streak needs a numeric count");let a=[];(Array.isArray(e.days)?e.days:[]).forEach((l,s)=>{let u=L(l?.label,4);if(!u){t.at("days").at(s).drop("day has no label");return}a.push(_({label:u,date:L(l.date,3),done:l.done===!0,today:l.today===!0}))});let o=L(e.label,30)??"Current streak",i=L(e.unit,12)??"days";return{type:"streak",count:n,label:o,unit:i,days:U(a,7,t,"days")}}var Kt=S(N(),1);function Qz(e,t){return e===1&&t.endsWith("s")?t.slice(0,-1):t}function i4({count:e,label:t,unit:n,days:a}){return(0,Kt.jsxs)("div",{className:"hb-card hb-streak",children:[(0,Kt.jsxs)("div",{className:"hb-streak-head",children:[(0,Kt.jsxs)("div",{children:[(0,Kt.jsx)("div",{className:"hb-streak-label",children:t}),(0,Kt.jsxs)("div",{className:"hb-streak-count",children:[dt(e,{digits:3})," ",(0,Kt.jsx)("span",{children:Qz(e,n)})]})]}),(0,Kt.jsx)("span",{className:"hb-streak-medal",children:(0,Kt.jsx)(fe,{name:"star",size:24,stroke:2.4})})]}),a.length>0&&(0,Kt.jsx)("div",{className:"hb-streak-week",style:{gridTemplateColumns:`repeat(${a.length}, minmax(0, 1fr))`},children:a.map((r,o)=>(0,Kt.jsxs)("div",{className:r.today?"hb-streak-day hb-streak-today":"hb-streak-day",children:[(0,Kt.jsx)("span",{className:"hb-streak-day-label",children:r.label}),r.done?(0,Kt.jsx)("span",{className:"hb-streak-done",children:(0,Kt.jsx)(fe,{name:"check",size:15,stroke:2.6})}):(0,Kt.jsx)("span",{className:"hb-streak-date",children:r.date??"\xB7"}),(0,Kt.jsx)("span",{className:"hb-streak-dot"})]},o))})]})}var Pz=8,Ag=120,Wz=["title","label","name","caption","text"],Jz=["subtitle","value","text","caption","note","description"];function e_(e){let t=ko(e,Ag);if(t===e)return t;let n=e.slice(0,Ag-1),a=n.search(/\s\S*$/);if(a>Ag/2)return t;let r=n.slice(0,Math.max(a,0)).replace(/[\s,;:.–—-]+$/,"");return r?`${r}\u2026`:""}function l4(e,t,n,a){let r=te([e.items,e.tiles]);if(!r)return t.drop("tiles needs items");let o=[];return r.forEach((i,l)=>{let s=t_(i);if(!s){t.at("items").at(l).drop("tile has no title");return}if(ze(s.ask)||ze(s.run)){t.at("items").at(l).drop(fn);return}o.push({...s,...qe(i,t.at("items").at(l),n,a)})}),o.length?{type:"tiles",items:U(o,Pz,t,"tiles")}:t.drop("tiles has no item with a title")}function t_(e){if(!e||typeof e!="object")return null;let t=Wz.find(r=>L(e[r])!==void 0);if(!t)return null;let n=[];for(let r of Jz){let o=ar(e[r],1/0);r!==t&&o!==void 0&&n.push(o)}let a=n.length&&e_(n.join(" \xB7 "))||void 0;return _({title:L(e[t],40),subtitle:a,image:we(e.image),icon:So(e.icon),ask:L(e.ask,300),run:L(e.run,300)})}var zu=S(j(),1);var wt=S(N(),1),s4=[1,4,8,3,6];function u4({items:e}){return(0,wt.jsx)("div",{className:"hb-tiles",children:e.map((t,n)=>(0,wt.jsx)(a_,{tile:t,wash:s4[n%s4.length],id:`items.${n}`},n))})}function n_(e,t,n){if(e.run)return()=>t(e.run);if(e.ask)return()=>n(e.ask)}function a_({tile:e,wash:t,id:n}){let{send:a,fill:r}=(0,zu.useContext)(ue),{chatActions:o}=(0,zu.useContext)(J),i=Yt(),l=Xe({info:e.info,title:e.infoTitle??e.title,id:n}),[s,u]=(0,zu.useState)(!1),c=n_(e,a,r),p=`var(--hb-chart-${t})`,d=(0,wt.jsxs)(wt.Fragment,{children:[i&&e.image&&!s&&(0,wt.jsx)("img",{src:e.image,alt:"",loading:"lazy",referrerPolicy:"no-referrer",onError:()=>u(!0)}),e.icon&&(0,wt.jsx)("span",{className:"hb-tile-icon",children:(0,wt.jsx)(fe,{name:e.icon,size:18,stroke:2.2})}),(0,wt.jsxs)("span",{className:"hb-tile-text",children:[(0,wt.jsx)("span",{className:"hb-tile-title",children:e.title}),e.subtitle&&(0,wt.jsx)("span",{className:"hb-tile-subtitle",children:e.subtitle})]})]}),h={background:`linear-gradient(140deg, ${p}, color-mix(in srgb, ${p} 55%, #140c24))`},f=l.has&&!c?l.open:void 0,x=c?(0,wt.jsx)("button",{type:"button",className:"hb-tile",disabled:!o,onClick:o?c:void 0,title:o?e.run:"No chat here.",style:h,children:d}):(0,wt.jsx)("div",{className:f?"hb-tile hb-tile-static hb-tile-open":"hb-tile hb-tile-static",style:h,onClick:f,children:d});return l.has?(0,wt.jsxs)(wt.Fragment,{children:[(0,wt.jsxs)("div",{className:"hb-tile-cell",children:[x,l.mark]}),(0,wt.jsx)(ga,{peek:l.peek})]}):x}var c4=12;function d4(e,t,n,a){let r=r_(e,t);if(!r)return t.drop("timeline needs groups");let o=[];return r.forEach(({group:i,at:l})=>{let s=te([i?.items,i?.events,i?.stops,i?.steps]);if(!s){l.drop("group has no items list");return}let u=[];if(s.forEach((c,p)=>{let d=o_(c);if(!d){l.at("items").at(p).drop("stop has no title");return}u.push({...d,...qe(c,l.at("items").at(p),n,a)})}),!u.length){l.drop("group has no stop with a title");return}o.push({label:L(i.label,50)??"",items:U(u,12,l,"stops")})}),o.length?_({type:"timeline",title:L(e.title,60),groups:U(o,14,t,"groups")}):t.drop("timeline has no group with a stop")}function r_(e,t){if(Array.isArray(e.groups))return e.groups.map((a,r)=>({group:a,at:t.at("groups").at(r)}));let n=te([e.events,e.items,e.steps,e.stops]);return n?[{group:{label:"",items:n},at:t}]:null}function o_(e){if(!e||typeof e!="object")return null;let t=M([e.title,e.name,e.label,e.activity,e.event],80),n=L(e.time,60),a=Ke([e.note,e.text,e.description,e.detail],160);return!t&&n&&n.length>c4&&(t=n,n=void 0),t?_({time:n?.slice(0,c4),title:t,place:M([e.place,e.location],60),note:a,icon:So(e.icon)}):null}var kt=S(N(),1),Cg=e=>`${Math.round(e)}\xB0`;function i_({counts:e}){let t=[];e.need?(e.overdue&&t.push((0,kt.jsxs)("span",{className:"hb-brief-bad",children:[e.overdue," overdue"]},"o")),t.push((0,kt.jsxs)("span",{children:[e.need," need you"]},"n"))):t.push((0,kt.jsx)("span",{children:"Nothing needs you today"},"n"));let n=e.handled?(0,kt.jsxs)("span",{className:"hb-brief-good",children:["\u2713 ",e.handled," handled"]}):null,a=t.flatMap((r,o)=>o?[", ",r]:[r]);return(0,kt.jsxs)("p",{className:"hb-brief-line",children:[a,n&&(0,kt.jsxs)(kt.Fragment,{children:[", and ",n]}),"."]})}function p4({greeting:e,date:t,place:n,temp:a,condition:r,high:o,low:i,sky:l,counts:s}){let u=[o!==void 0?`H ${Cg(o)}`:null,i!==void 0?`L ${Cg(i)}`:null].filter(Boolean).join(" \xB7 ");return(0,kt.jsxs)("section",{className:`hb-brief hb-brief-${l}`,children:[(0,kt.jsxs)("div",{className:"hb-brief-top",children:[(0,kt.jsxs)("div",{className:"hb-brief-hello",children:[(t||n)&&(0,kt.jsx)("span",{className:"hb-brief-date",children:[t,n].filter(Boolean).join(" \xB7 ")}),(0,kt.jsx)("h2",{children:e})]}),a!==void 0&&(0,kt.jsxs)("div",{className:"hb-brief-wx",children:[(0,kt.jsx)("span",{className:"hb-brief-temp",children:Cg(a)}),(0,kt.jsx)("span",{className:"hb-brief-sky",children:[r,u].filter(Boolean).join(" \xB7 ")})]})]}),(0,kt.jsx)(i_,{counts:s})]})}var l_=["clear","cloud","rain","snow","storm","fog","night"],Eg=e=>{let t=D(e);return t!==null&&t>=0?Math.floor(t):0};function h4(e,t){let n=M([e.greeting],80);if(!n)return t.drop("briefing needs a greeting");let a=e.counts??{};return _({type:"briefing",greeting:n,date:M([e.date],40),place:M([e.place],60),temp:D(e.temp)??void 0,condition:M([e.condition],40),high:D(e.high)??void 0,low:D(e.low)??void 0,sky:l_.includes(e.sky)?e.sky:"clear",counts:{overdue:Eg(a.overdue),need:Eg(a.need),handled:Eg(a.handled)}})}var zi=S(j(),1);var ln=S(N(),1);function s_({idea:e,group:t}){let{fill:n}=(0,zi.useContext)(ue),{chatActions:a}=(0,zi.useContext)(J),r=Yt(),[o,i]=(0,zi.useState)(!1);return(0,ln.jsxs)("button",{type:"button",className:"hb-prep-idea",disabled:!a,onClick:a?()=>n(`Tell me more about ${e.title} for ${t}`):void 0,children:[r&&!o&&(0,ln.jsx)("img",{src:e.photo,alt:"",loading:"lazy",referrerPolicy:"no-referrer",onError:()=>i(!0)}),(0,ln.jsxs)("span",{className:"hb-prep-cap",children:[e.title,e.note&&(0,ln.jsx)("small",{children:e.note})]})]})}function u_({group:e}){let{fill:t}=(0,zi.useContext)(ue),{chatActions:n}=(0,zi.useContext)(J);return(0,ln.jsxs)("article",{className:"hb-prep-group",children:[(0,ln.jsxs)("div",{className:"hb-prep-head",children:[(0,ln.jsx)("span",{className:"hb-prep-title",children:e.title}),e.date&&(0,ln.jsx)("span",{className:"hb-prep-date",children:e.date})]}),(0,ln.jsx)("div",{className:"hb-prep-grid",children:e.ideas.map((a,r)=>(0,ln.jsx)(s_,{idea:a,group:e.title},r))}),e.ask&&(0,ln.jsx)("button",{type:"button",className:"hb-prep-ask",disabled:!n,onClick:n?()=>t(e.ask.text):void 0,children:e.ask.label})]})}function f4({groups:e}){return(0,ln.jsxs)("div",{className:"hb-prep",children:[(0,ln.jsx)("span",{className:"hb-prep-label",children:"Prepared for you"}),e.map((t,n)=>(0,ln.jsx)(u_,{group:t},n))]})}function b4(e,t){let n=[];return(Array.isArray(e.groups)?e.groups:[]).slice(0,2).forEach((a,r)=>{let o=M([a?.title],60),i=(Array.isArray(a?.ideas)?a.ideas:[]).map(u=>{let c=M([u?.title],40),p=we(u?.photo);return!c||!p||ze(c)?null:_({title:c,note:M([u?.note],80),photo:p,link:we(u?.link)})}).filter(Boolean).slice(0,4);if(!o||i.length<2){t.at("groups").at(r).drop("a group needs a title and 2-4 ideas");return}let l=M([a?.ask?.label],40),s=M([a?.ask?.text],160);n.push(_({title:o,date:M([a?.date],30),ideas:i,ask:l&&s&&!ze(s)?{label:l,text:s}:void 0}))}),n.length?{type:"prepared",groups:n}:t.drop("prepared has no group with ideas")}var c_=["overdue","today","soon","open"],d_=["closed","tracking","protected"],m4=(e,t,n)=>(Array.isArray(e)?e:[]).map(a=>M([a],n)).filter(a=>!!a).slice(0,t);function g4(e){if(!e||typeof e!="object")return;let t=_({from:M([e.from],120),received:M([e.received],40),about:m4(e.about,4,60),trail:m4(e.trail,8,80)});return t.from||t.about.length||t.trail.length?t:void 0}function x4(e,t){let n=[];(Array.isArray(e.need)?e.need:[]).slice(0,20).forEach((r,o)=>{let i=M([r?.id],40),l=M([r?.title],80);if(!i||!l){t.at("need").at(o).drop("card needs an id and a title");return}let s=M([r?.help],120),u=we(r?.link?.url),c=M([r?.link?.label],40);n.push(_({id:i,title:l,amount:M([r?.amount],20),state:c_.includes(r?.state)?r.state:"open",stateText:M([r?.stateText],60),help:s&&!ze(s)?s:void 0,link:u&&c?{label:c,url:u}:void 0,details:g4(r?.details)}))});let a=[];return(Array.isArray(e.handled)?e.handled:[]).slice(0,6).forEach((r,o)=>{let i=M([r?.id],40),l=M([r?.title],80);if(!i||!l||!d_.includes(r?.kind)){t.at("handled").at(o).drop("row needs an id, a title, a kind");return}a.push(_({id:i,title:l,amount:M([r?.amount],20),kind:r.kind,verb:M([r?.verb],30)??"",why:M([r?.why],120),reopen:r?.reopen===!0?!0:void 0,details:g4(r?.details)}))}),{type:"tracker",need:n,handled:a}}var Na=S(j(),1);var K=S(N(),1),y4="hermes-genui.tracker.view",Mg="hermes-genui.tracker.handled";function Rg(e){try{return localStorage.getItem(e)}catch{return null}}function v4(e,t){try{localStorage.setItem(e,t)}catch{}}function w4({d:e}){return e?(0,K.jsxs)("details",{className:"hb-tr-details",children:[(0,K.jsx)("summary",{children:"Details"}),(0,K.jsxs)("dl",{children:[e.from&&(0,K.jsxs)(K.Fragment,{children:[(0,K.jsx)("dt",{children:"From"}),(0,K.jsx)("dd",{children:e.from})]}),e.received&&(0,K.jsxs)(K.Fragment,{children:[(0,K.jsx)("dt",{children:"Received"}),(0,K.jsx)("dd",{children:e.received})]}),e.about.length>0&&(0,K.jsxs)(K.Fragment,{children:[(0,K.jsx)("dt",{children:"About"}),(0,K.jsx)("dd",{children:e.about.join(" \xB7 ")})]}),e.trail.length>0&&(0,K.jsxs)(K.Fragment,{children:[(0,K.jsx)("dt",{children:"So far"}),(0,K.jsx)("dd",{children:e.trail.join(" \u2192 ")})]})]})]}):null}function p_({card:e}){let{fill:t}=(0,Na.useContext)(ue),{externalResources:n,chatActions:a}=(0,Na.useContext)(J);return(0,K.jsxs)("article",{className:`hb-tr-card hb-tr-${e.state}`,children:[(0,K.jsxs)("div",{className:"hb-tr-top",children:[(0,K.jsx)("span",{className:"hb-tr-title",children:e.title}),e.amount&&(0,K.jsx)("span",{className:"hb-tr-amount",children:e.amount})]}),e.stateText&&(0,K.jsx)("span",{className:`hb-tr-pill hb-tr-pill-${e.state}`,children:e.stateText}),(e.link||e.help)&&(0,K.jsxs)("div",{className:"hb-tr-acts",children:[e.link&&(n?(0,K.jsxs)("a",{className:"hb-tr-go",href:e.link.url,target:"_blank",rel:"noreferrer",children:[e.link.label," \u2197"]}):(0,K.jsxs)("span",{children:[e.link.label," (link unavailable)"]})),e.help&&(0,K.jsx)("button",{type:"button",className:"hb-tr-help",disabled:!a,onClick:a?()=>t(e.help):void 0,children:e.help})]}),(0,K.jsx)(w4,{d:e.details})]})}function h_({row:e,onReopen:t}){let{trackerManagement:n}=(0,Na.useContext)(J);return(0,K.jsxs)("article",{className:`hb-tr-row hb-tr-${e.kind}`,children:[(0,K.jsxs)("div",{className:"hb-tr-top",children:[(0,K.jsxs)("span",{className:"hb-tr-title",children:[e.title,e.amount?` \xB7 ${e.amount}`:""]}),(0,K.jsx)("span",{className:"hb-tr-verb",children:e.kind==="closed"?`\u2713 ${e.verb}`:e.verb})]}),e.why&&(0,K.jsx)("span",{className:"hb-tr-why",children:e.why}),n&&e.reopen&&(0,K.jsx)("button",{type:"button",className:"hb-tr-link",onClick:()=>t(e.id),children:"Reopen"}),(0,K.jsx)(w4,{d:e.details})]})}function k4({need:e,handled:t}){let{rest:n}=(0,Na.useContext)(ue),{trackerManagement:a}=(0,Na.useContext)(J),[r,o]=(0,Na.useState)(()=>a&&Rg(y4)==="done"?"done":"need"),[i,l]=(0,Na.useState)([]),[s,u]=(0,Na.useState)(!1),c=a?t.filter(f=>!i.includes(f.id)):t;(0,Na.useEffect)(()=>{if(!a)return;let f=Number(Rg(Mg));v4(Mg,String(t.length)),Rg(Mg)!==null&&Number.isFinite(f)&&t.length>f&&f>0&&u(!0)},[t.length,a]);let p=f=>{o(f),a&&v4(y4,f)},d=f=>{a&&(l(x=>[...x,f]),n?.(`/assistant/items/${f}`,{method:"POST",body:{status:"suggested"}}))},h=e.some(f=>f.state==="overdue");return(0,K.jsxs)("div",{className:"hb-tr",children:[!a&&(0,K.jsx)("div",{className:"hb-text",role:"note",children:"Tracker snapshot. Reopening items is unavailable in this view."}),(0,K.jsxs)("div",{className:"hb-tr-switch",role:"tablist","aria-label":"Needs you or handled",children:[(0,K.jsxs)("button",{type:"button",role:"tab","aria-selected":r==="need",onClick:()=>p("need"),children:["Needs you ",(0,K.jsx)("span",{className:`hb-tr-badge${h?" hb-tr-badge-red":""}`,children:e.length})]}),(0,K.jsxs)("button",{type:"button",role:"tab","aria-selected":r==="done",onClick:()=>p("done"),children:["Handled ",(0,K.jsxs)("span",{className:`hb-tr-badge hb-tr-badge-green${a&&s?" hb-tr-pulse":""}`,children:["\u2713 ",c.length]})]})]}),(0,K.jsx)("div",{className:"hb-tr-list",role:"tabpanel",children:r==="need"?e.length?e.map(f=>(0,K.jsx)(p_,{card:f},f.id)):(0,K.jsx)("p",{className:"hb-tr-empty",children:"Nothing needs you right now."}):c.length?c.map(f=>(0,K.jsx)(h_,{row:f,onReopen:d},f.id)):(0,K.jsx)("p",{className:"hb-tr-empty",children:"When a payment, renewal or delivery mail arrives, it lands here with the reason."})})]})}var ot=S(N(),1);function S4({title:e,groups:t}){return(0,ot.jsxs)("div",{className:"hb-card hb-timeline",children:[e&&(0,ot.jsx)("div",{className:"hb-card-title",children:e}),t.map((n,a)=>(0,ot.jsxs)("div",{className:"hb-timeline-group",children:[n.label&&(0,ot.jsx)("span",{className:"hb-chip hb-chip-soft",children:n.label}),n.items.map((r,o)=>(0,ot.jsx)(f_,{stop:r,last:o===n.items.length-1,id:`groups.${a}.items.${o}`},o))]},a))]})}function f_({stop:e,last:t,id:n}){let a=Xe({info:e.info,title:e.infoTitle??e.title,meta:[e.time,e.place].filter(Boolean).join(" \xB7 ")||void 0,id:n}),r=(0,ot.jsxs)("div",{className:a.has?"hb-stop hb-stop-open":"hb-stop",onClick:a.has?a.open:void 0,children:[(0,ot.jsx)("span",{className:"hb-stop-time",children:e.time??""}),(0,ot.jsxs)("span",{className:"hb-stop-rail",children:[(0,ot.jsx)("span",{className:"hb-stop-dot",children:e.icon?(0,ot.jsx)(fe,{name:e.icon,size:12,stroke:2.4}):(0,ot.jsx)("span",{className:"hb-stop-pip"})}),!t&&(0,ot.jsx)("span",{className:"hb-stop-line"})]}),(0,ot.jsxs)("div",{className:t?"hb-stop-body":"hb-stop-body hb-stop-body-gap",children:[(0,ot.jsxs)("div",{className:"hb-stop-title",children:[e.title,a.mark]}),e.place&&(0,ot.jsxs)("div",{className:"hb-stop-place",children:[(0,ot.jsx)(fe,{name:"pin",size:12,stroke:2.2}),e.place]}),e.note&&(0,ot.jsx)("div",{className:"hb-stop-note",children:e.note})]})]});return(0,ot.jsxs)(ot.Fragment,{children:[r,a.peek]})}var P=S(N(),1);var es={chart:{read:mp,Component:({block:e})=>(0,P.jsx)(Yl,{spec:e.spec,pointInfo:e.pointInfo})},kpis:{read:dT,Component:({block:e})=>(0,P.jsx)(YS,{items:e.items})},source:{read:xp,Component:({block:e})=>(0,P.jsx)(ql,{...e})},timeline:{read:d4,Component:({block:e})=>(0,P.jsx)(S4,{...e})},images:{read:TN,Component:({block:e})=>(0,P.jsx)(cS,{block:e})},callout:{read:MT,Component:({block:e})=>(0,P.jsx)(BS,{...e})},calendar_add:{read:NS,Component:({block:e})=>(0,P.jsx)(SS,{...e})},person:{read:CS,Component:({block:e})=>(0,P.jsx)(AS,{...e})},quote:{read:RS,Component:({block:e})=>(0,P.jsx)(MS,{...e})},calendar:{read:kS,Component:({block:e})=>(0,P.jsx)(bS,{...e})},upnext:{read:DS,Component:({block:e})=>(0,P.jsx)(LS,{...e})},weather:{read:$S,Component:({block:e})=>(0,P.jsx)(HS,{...e})},widget:{read:TT,Component:({block:e})=>(0,P.jsx)(ET,{block:e})},briefing:{read:h4,Component:({block:e})=>(0,P.jsx)(p4,{...e})},tracker:{read:x4,Component:({block:e})=>(0,P.jsx)(k4,{...e})},prepared:{read:b4,Component:({block:e})=>(0,P.jsx)(f4,{...e})},table:{read:yp,Component:({block:e})=>(0,P.jsx)(cp,{...e})},list:{read:IN,Component:({block:e})=>(0,P.jsx)(_N,{...e})},progress:{read:qN,Component:({block:e})=>(0,P.jsx)(XN,{...e})},streak:{read:o4,Component:({block:e})=>(0,P.jsx)(i4,{...e})},heatmap:{read:SN,Component:({block:e})=>(0,P.jsx)(vN,{...e})},flip:{read:JT,Component:({block:e})=>(0,P.jsx)(WT,{...e})},flow:{read:rN,Component:({block:e})=>(0,P.jsx)(aN,{...e})},steps:{read:a4,Component:({block:e})=>(0,P.jsx)(r4,{...e})},layers:{read:jN,Component:({block:e})=>(0,P.jsx)(UN,{...e})},heading:{read:Ek,Component:({block:e})=>(0,P.jsx)(Sk,{text:e.text})},text:{read:Mk,Component:({block:e})=>(0,P.jsx)(Tk,{text:e.text})},stat:{read:gp,Component:({block:e})=>(0,P.jsx)(Xl,{item:e})},divider:{read:Rk,Component:()=>(0,P.jsx)(Nk,{})},badge:{read:Bk,Component:({block:e})=>(0,P.jsx)(Ak,{...e})},link:{read:Ok,Component:({block:e})=>(0,P.jsx)(Md,{...e})},image:{read:zk,Component:({block:e})=>(0,P.jsx)(Ck,{...e})},bar:{read:Bd,Component:({block:e})=>(0,P.jsx)(Rd,{...e})},actions:{read:yk,Component:({block:e})=>(0,P.jsx)(gk,{items:e.items})},button:{read:vk,Component:({block:e})=>(0,P.jsx)(xk,{...e})},tiles:{read:l4,Component:({block:e})=>(0,P.jsx)(u4,{items:e.items})},cards:{read:HT,Component:({block:e})=>(0,P.jsx)(zT,{...e})},tasks:{read:jT,Component:({block:e})=>(0,P.jsx)(UT,{...e})},result:{read:GT,Component:({block:e})=>(0,P.jsx)(YT,{...e})},suggestions:{read:qT,Component:({block:e})=>(0,P.jsx)(XT,{...e})},checklist:{read:QT,Component:({block:e})=>(0,P.jsx)(FT,{...e})},calculator:{read:iS,Component:({block:e})=>(0,P.jsx)(oS,{...e})},simulate:{read:KN,Component:({block:e})=>(0,P.jsx)(n4,{...e})},form:{read:cN,Component:({block:e})=>(0,P.jsx)(gN,{...e})},row:{read:Mu,Component:({block:e,draw:t})=>(0,P.jsx)(AN,{kinds:e.children.map(n=>n.type),children:t(e.children)})},section:{read:Mu,Component:({block:e,draw:t})=>(0,P.jsx)(MN,{title:e.title,collapsed:e.collapsed,children:t(e.children)})},grid:{read:Mu,Component:({block:e,draw:t})=>(0,P.jsx)(CN,{children:t(e.children)})},columns:{read:Mu,Component:({block:e,draw:t})=>(0,P.jsx)(EN,{children:t(e.children)})},tabs:{read:kg,Component:({block:e,draw:t})=>(0,P.jsx)(RN,{labels:e.tabs.map(n=>n.label),badges:e.tabs.map(n=>n.badge),panel:n=>t(e.tabs[n].children)})}};var Li=S(j(),1);var _i=S(N(),1),b_="Pending\u2026";function T4({items:e}){let{send:t}=(0,Li.useContext)(ue),{chatActions:n}=(0,Li.useContext)(J),[a,r]=(0,Li.useState)(null),o=(0,Li.useRef)(0);return(0,_i.jsxs)("div",{className:"hb-followups",children:[e.map((i,l)=>(0,_i.jsxs)("button",{type:"button",className:"hb-pill",title:n?i.run:"No chat here.",disabled:!n,onClick:async()=>{if(!n)return;let s=++o.current;r("pending");let u="unknown";try{let c=await t(i.run,{force:!0});typeof c=="string"&&Object.prototype.hasOwnProperty.call(_a,c)&&(u=c)}catch{}s===o.current&&r(u)},children:[(0,_i.jsx)(fe,{name:"spark",size:14,stroke:2.2}),(0,_i.jsx)("span",{className:"hb-followup-label",children:i.label})]},l)),(0,_i.jsx)("span",{className:"hb-followups-said",role:"status","aria-live":"polite",children:n?a==="pending"?b_:a?_a[a]:"":""})]})}var mV=Object.keys(es);function Op(e){let t=e,n,a,r,o,i,l,s=new Ll;Bg(t)&&Array.isArray(t.blocks)&&(typeof t.type!="string"&&(n=pk(t.version),a=L(t.updated_at,40),r=m_(t.links,s.at("links")),o=au(t.align),i=au(t.text_align),l=g_(t.follow_ups,s.at("follow_ups"))),t=t.blocks),Bg(t)&&typeof t.type=="string"&&(t=[t]);let u=[];Array.isArray(t)&&t.forEach((p,d)=>{u.push(...Og(p,s.at(d),0))});let c={blocks:u,dropped:s.dropped};return n!==void 0&&(c.version=n),a!==void 0&&(c.updatedAt=a),r!==void 0&&(c.links=r),o!==void 0&&(c.align=o),i!==void 0&&(c.textAlign=i),l!==void 0&&(c.followUps=l),c}function zg(e){return e.align}function _g(e){return e.text_align}function Bg(e){return e!==null&&typeof e=="object"&&!Array.isArray(e)}function m_(e,t){if(!Array.isArray(e))return;let n=[];e.forEach((r,o)=>{let i=dk(typeof r=="string"?r:r?.id);if(!i){t.at(o).drop("a link must name a board by its address");return}let l=typeof r=="object"&&r!==null?L(r.note,80):void 0;n.push(l?{id:i,note:l}:{id:i})});let a=U(n,3,t,"links");return a.length?a:void 0}function g_(e,t){if(!Array.isArray(e))return;let n=[];e.forEach((r,o)=>{let i=M([r?.label,r?.text],1/0),l=M([r?.run,r?.ask,r?.message],1/0);if(!i||!l){t.at(o).drop("button needs a label and a run message");return}if(ze(l)){t.at(o).drop(fn);return}n.push({label:i,run:l})});let a=U(n,4,t,"follow-ups");return a.length?a:void 0}function Og(e,t,n){if(!Bg(e))return t.drop("not a block object"),[];let a=e.type;if(gS()&&$m(a,t))return[];let r=Object.hasOwn(es,a)?es[a]:void 0;if(!r)return t.drop(`unknown type "${a}"`),[];let o=r.read(e,t,n,Og);if(!o)return[];let i=Array.isArray(o)?o:[o];e.info!=null&&ap.has(a)?t.at("info").drop(`${a} takes no details of its own`):i.length===1&&Object.assign(i[0],qe(e,t,n,Og));let l=au(e.align);if(l)for(let u of i)zg(u)===void 0&&Object.assign(u,{align:l});let s=au(e.text_align);if(s)for(let u of i)_g(u)===void 0&&Object.assign(u,{text_align:s});return i}var ft=S(j(),1);var x_=24,y_=8,zp=(e,t,n)=>Math.max(t,Math.min(n,e));function N4(e,t,n,a,r=8,o=y_){let i=Math.max(t.left,a.left)+o,l=Math.max(t.top,a.top)+o,s=Math.min(t.left+t.width,a.left+a.width)-o,u=Math.min(t.top+t.height,a.top+a.height)-o,{width:c,height:p}=n,d=e.left+e.width/2,h=e.top+e.height/2,f=(m,b)=>m>=i&&b>=l&&m+c<=s&&b+p<=u,x=(m,b,y)=>f(b,y)?{side:m,left:b-t.left,top:y-t.top}:null,v=zp(h-x_,l,u-p),g=zp(d-c/2,i,s-c);return x("right",e.left+e.width+r,v)??x("left",e.left-r-c,v)??x("below",g,e.top+e.height+r)??x("above",g,e.top-r-p)}function A4(e){let t=e.find(vm),n=a=>a.type==="chart"||a.type==="table"&&a!==t||(a.type==="row"||a.type==="section")&&a.children.some(n);return e.some(n)?480:340}var Di=S(N(),1);function M4(){let e=(0,ft.useContext)(Si);(0,ft.useContext)(Bm);let t=e?.open;return!e?.wide||!t||t.mode!=="panel"||!t.anchor.isConnected?null:(0,Di.jsx)(k_,{open:t,onClose:e.close,onNoRoom:e.showPeek},t.opening)}var C4=18,E4=({left:e,top:t,width:n,height:a})=>({left:e,top:t,width:n,height:a});function v_(e){let t=e.lastIndexOf("#");return t>0?e.slice(0,t):null}var w_=(e,t)=>e.side===t.side&&e.left===t.left&&e.top===t.top&&e.notch===t.notch;function k_({open:e,onClose:t,onNoRoom:n}){let a=(0,ft.useRef)(null),r=(0,ft.useRef)(null),o=(0,ft.useId)(),[i,l]=(0,ft.useState)(null),s=(0,ft.useRef)(e.anchor);s.current=e.anchor,(0,ft.useLayoutEffect)(()=>{let d=a.current,h=d?.parentElement;if(!d||!h||!e.anchor.isConnected)return;let f=e.anchor.getBoundingClientRect(),x=h.getBoundingClientRect(),v=d.getBoundingClientRect(),g={left:0,top:0,width:window.innerWidth,height:window.innerHeight},m=N4(E4(f),E4(x),{width:v.width,height:v.height},g);if(!m){n(e.id);return}let b=m.side==="right"||m.side==="left",y=b?f.top+f.height/2-x.top-m.top:f.left+f.width/2-x.left-m.left,w={...m,notch:zp(y,C4,(b?v.height:v.width)-C4)};l(k=>k&&w_(k,w)?k:w)});let[,u]=(0,ft.useReducer)(d=>d+1,0);(0,ft.useEffect)(()=>{let d=h=>{let f=a.current,x=f?.parentElement;x&&h.target instanceof Node&&x.contains(h.target)&&!f.contains(h.target)&&u()};return window.addEventListener("scroll",d,!0),window.addEventListener("resize",u),()=>{window.removeEventListener("scroll",d,!0),window.removeEventListener("resize",u)}},[]);let c=i!==null;(0,ft.useLayoutEffect)(()=>{c&&r.current?.focus({preventScroll:!0})},[c]),(0,ft.useLayoutEffect)(()=>{let d=a.current;return()=>{let h=s.current;d?.contains(document.activeElement)&&h.isConnected&&h.focus({preventScroll:!0})}},[]),(0,ft.useEffect)(()=>{let d=Ro(),h=x=>{x.key!=="Escape"||!cr(d)||(x.stopImmediatePropagation(),t())},f=x=>{if(!cr(d))return;let v=x.target;v&&(a.current?.contains(v)||s.current.contains(v))||t()};return window.addEventListener("keydown",h),document.addEventListener("pointerdown",f,!0),()=>{window.removeEventListener("keydown",h),document.removeEventListener("pointerdown",f,!0),Bo(d)}},[t]);let p={width:A4(e.info),left:i?.left??0,top:i?.top??0,...i?{"--hb-info-notch":`${i.notch}px`}:{visibility:"hidden"}};return(0,Di.jsxs)("div",{ref:a,className:"hb-info-panel",role:"dialog","aria-modal":"false","aria-labelledby":o,"data-side":i?.side,style:p,children:[(0,Di.jsx)("span",{className:"hb-info-panel-notch","aria-hidden":"true"}),(0,Di.jsx)(or.Provider,{value:v_(e.id),children:(0,Di.jsx)(tp,{title:e.title,meta:e.meta,info:e.info,compact:!1,onClose:t,titleId:o,titleRef:r})})]})}var Ue=S(N(),1),S_=new Set(["heading","text","stat","callout"]);function T_({block:e}){let t=es[e.type];if(!t)return null;let{Component:n}=t,a=(0,Ue.jsx)(Lg,{block:e,children:(0,Ue.jsx)(n,{block:e,draw:Dg})});return N_(e)?(0,Ue.jsx)(C_,{block:e,children:a}):a}function N_(e){return!!Hm(e).info?.length&&!ap.has(e.type)}function A_(e){let t=e;for(let n of[t.title,t.spec?.title,t.label,t.place])if(typeof n=="string"&&n.trim())return n;return"Details"}function C_({block:e,children:t}){let{info:n,infoTitle:a}=Hm(e),{has:r,mark:o,peek:i}=Xe({info:n,title:a??A_(e),id:"block"});return r?(0,Ue.jsxs)("div",{className:"hb-info-corner",children:[t,o,i]}):t}var Lg=class extends mr.Component{state={failed:!1};static getDerivedStateFromError(){return{failed:!0}}componentDidCatch(t,n){console.error(`hermes-genui: a "${this.props.block.type}" block failed to draw`,this.props.block,t)}render(){return this.state.failed?(0,Ue.jsx)("p",{className:"hb-block-failed",role:"note",children:"This part couldn't be drawn."}):this.props.children}};function E_(e,t,n){let a=Zb(e);if(a!==void 0)return Od(e,a),a;if(n){let r=_k(e);return Od(e,r),r}return Od(e,String(t)),t}function M_({block:e,flat:t}){let n=(0,mr.useContext)(or),a=n===null?t:`${n}/${t}`;return(0,Ue.jsx)(or.Provider,{value:a,children:(0,Ue.jsx)(R_,{block:e})})}function Dg(e){let t=new Map,n=e.some(a=>Zb(a)!==void 0);return e.map((a,r)=>{let o=Fb(a),i=t.get(o)??0;return t.set(o,i+1),(0,Ue.jsx)(M_,{block:a,flat:`${o}:${i}`},E_(a,r,n))})}function R_({block:e}){let{board:t,text:n}=b2(),a=zg(e)??t??"left",r=S_.has(e.type)?_g(e)??n??"left":"left",o=(0,Ue.jsx)(T_,{block:e});if(a==="left"&&r==="left")return o;let i=["hb-place"];return a!=="left"&&i.push(`hb-place-${a}`),r!=="left"&&i.push(`hb-ta-${r}`),(0,Ue.jsx)("div",{className:i.join(" "),...a!=="left"?{"data-align":a}:{},...r!=="left"?{"data-text-align":r}:{},children:o})}function R4({blocks:e,boardAlign:t,boardTextAlign:n,live:a,boardFollowUps:r}){let o=B_(e)?[]:L_(e),i=(0,mr.useRef)(null);return(0,mr.useEffect)(()=>i.current?nk(i.current):void 0,[]),(0,Ue.jsx)($l,{board:t,text:n,children:(0,Ue.jsx)(Co.Provider,{value:Dg,children:(0,Ue.jsx)(sS,{boardRef:i,children:(0,Ue.jsxs)("div",{className:"hb-blocks",ref:i,children:[(0,Ue.jsx)(ik,{children:jo(Dg(e))}),!!r?.length&&(0,Ue.jsx)(T4,{items:r}),(o.length>0||a===!0)&&(0,Ue.jsx)(D_,{parts:o,live:a}),(0,Ue.jsx)(M4,{})]})})})})}function B_(e){return e.some(t=>t.type==="source")}var O_=8,z_=/^\d{4}-\d{2}-\d{2}$/;function __(e){return e.replace(/\s+/g," ").trim()}function L_(e){let t=new Set,n=[],a=r=>{let o=r?__(r):"";!o||t.has(o)||(t.add(o),n.push(o))};for(let r of e)if(r.type==="source")if(r.items?.length)for(let o of r.items)a(o.label),a(o.accessed);else a(r.text);return n}function D_({parts:e,live:t}){let n=[],a=(r,o)=>{n.length&&n.push((0,Ue.jsx)("span",{className:"hb-provenance-dot","aria-hidden":"true",children:"\xB7"},`${r}-dot`)),n.push((0,Ue.jsx)(mr.Fragment,{children:o},r))};for(let[r,o]of e.entries()){if(r>=O_){a("more",(0,Ue.jsx)("span",{className:"hb-provenance-more",children:"\u2026"}));break}a(`part-${r}`,(0,Ue.jsx)("span",{className:z_.test(o)?"hb-provenance-time":"hb-provenance-source",children:o}))}return t===!0&&a("live",(0,Ue.jsx)("span",{className:"hb-provenance-badge","data-live":"live",children:"Live"})),(0,Ue.jsx)("div",{className:"hb-provenance",children:n})}var H_="hb-standalone-state";function _p(e){return e!==null&&typeof e=="object"&&!Array.isArray(e)}function _u(e){return _p(e)&&typeof e.version=="number"&&Number.isSafeInteger(e.version)&&e.version>1}function B4(e,t){try{let n=e.querySelectorAll(`[id="${H_}"]`);if(n.length!==1)return;let a=n[0];if(a.tagName!=="SCRIPT"||a.getAttribute("type")!=="application/json")return;let r=JSON.parse(a.textContent??"");if(!_p(r)||r.current!==!0||r.boardVersion!==1||!Object.hasOwn(r,"state")||!_p(r.state)||_p(t)&&Object.hasOwn(t,"version")&&t.version!==1)return;let o=Op(t);return o.blocks.length===0||o.version!==void 0&&o.version!==1?void 0:r.state}catch{return}}var bt=S(N(),1),$_={send:async()=>"nowhere",fill:()=>{}},U_=Object.freeze({available:!1,status:"idle"}),O4=()=>U_,z4=()=>()=>{},_4=()=>"unavailable";function D4(e){let t=_u(e.data)?{...e,coordinator:void 0,persistence:void 0}:e,[n,a]=(0,sn.useState)(()=>({data:t.data,coordinator:t.coordinator,persistence:t.persistence,generation:0}));return(!Object.is(n.data,t.data)||n.coordinator!==t.coordinator||n.persistence!==t.persistence)&&a({data:t.data,coordinator:t.coordinator,persistence:t.persistence,generation:n.generation+1}),(0,bt.jsx)(j_,{...t},n.generation)}function j_(e){let{persistence:t}=e,[n]=(0,sn.useState)(()=>({})),[a,r]=(0,sn.useState)(void 0);return(0,sn.useLayoutEffect)(()=>{if(t===void 0)return;let o=t.claimOwner(n);if(r(o===null?null:{read:o}),o!==null)return()=>t.releaseOwner(n)},[t,n]),t===void 0?(0,bt.jsx)(L4,{...e}):a===void 0?null:(0,bt.jsx)(L4,{...e,persistence:a===null?void 0:t,snapshotRead:a?.read})}function L4({data:e,remoteImages:t,coordinator:n,persistence:a,snapshotRead:r}){let[o]=(0,sn.useState)(()=>new Map),[i]=(0,sn.useState)(()=>new Ul(()=>n?.getSnapshot().available===!0));(0,sn.useLayoutEffect)(()=>(i.activate(),()=>i.dispose()),[i]);let[l]=(0,sn.useState)(()=>new Sp);(0,sn.useLayoutEffect)(()=>(l.activate(),()=>l.dispose()),[l]);let[s,u]=(0,sn.useState)(()=>new Set),[c]=(0,sn.useState)(()=>a!==void 0&&a.getStatus()!=="unavailable"),p=(0,sn.useSyncExternalStore)(a?.subscribe??z4,a?.getStatus??_4,_4),d=a===void 0?null:{read:r??(w=>a.read(w)),edit:(w,k)=>{let T=a.edit(w,k);return u(B=>{if(B.has(w)===!T)return B;let O=new Set(B);return T?O.delete(w):O.add(w),O}),T}},h=s.size>0,f=p==="unknown"?"Save unconfirmed":p==="unavailable"?h||c?"Local only":"":p==="saving"?h?"Saving\u2026 (some changes not saved)":"Saving\u2026":p==="failed"||h?"Not saved":p==="saved"?"Saved":"",x=(0,sn.useSyncExternalStore)(n?.subscribe??z4,n?.getSnapshot??O4,O4),v=Op(e);if(v.blocks.length===0)return(0,bt.jsx)("p",{role:"note",children:"This board couldn't be drawn."});let g=x.available&&n!==void 0,m=g?{send:n.send,fill:w=>{n.fill(w)}}:$_,b=x.status,y=b==="idle"?"":b==="pending"?"Pending\u2026":_a[b];return(0,bt.jsx)(ur.Provider,{value:{remoteImages:t===!0,openOutside:!1},children:(0,bt.jsx)(J.Provider,{value:{externalResources:!1,remoteImages:t===!0,trackerManagement:!1,chatActions:g,completeDraftedForms:!1},children:(0,bt.jsxs)(ue.Provider,{value:m,children:[(0,bt.jsxs)("div",{className:"hb-standalone-action-status","data-status":b,children:[n&&(g||b!=="idle")&&(0,bt.jsxs)("p",{className:"hb-text hb-standalone-action-feedback",role:"status","aria-live":"polite","aria-atomic":"true",children:[y&&`Board action: ${y}`,b==="pending"&&" Wait for this action to finish."]}),_u(e)?(0,bt.jsx)("p",{className:"hb-text",role:"note",children:"Answers here are not saved. Chat actions are off."}):!g&&(0,bt.jsx)("p",{className:"hb-text",role:"note",children:"No chat here."})]}),f&&(0,bt.jsx)("p",{className:"hb-text hb-standalone-state-feedback",role:"status","aria-live":"polite","aria-atomic":"true","data-save-status":p,children:`Board state: ${f}`}),(0,bt.jsx)(_r.Provider,{value:d,children:(0,bt.jsx)(No.Provider,{value:o,children:(0,bt.jsx)(ir.Provider,{value:"",children:(0,bt.jsx)(Tp.Provider,{value:l,children:(0,bt.jsx)(xi.Provider,{value:i,children:(0,bt.jsx)(R4,{blocks:v.blocks,boardAlign:v.align,boardTextAlign:v.textAlign,boardFollowUps:v.followUps})})})})})})]})})})}var H4=new TextEncoder,I_=/[\uD800-\uDFFF]/u;function $4(e){if(I_.test(e))throw new Error("Invalid Unicode string");return e}function Lu(e,t=new Set,n=0){if(n>128)throw new Error("JSON nesting exceeds local bound");if(e===null||typeof e=="boolean")return e;if(typeof e=="string")return $4(e);if(typeof e=="number"&&Number.isFinite(e))return e;if(typeof e!="object"||e===null)throw new Error("Not a JSON value");if(t.has(e))throw new Error("Circular JSON value");t.add(e);try{if(Array.isArray(e)){if(Object.getPrototypeOf(e)!==Array.prototype||e.length>20480||Reflect.ownKeys(e).length!==e.length+1)throw new Error("Invalid JSON array");let o=[];for(let i=0;i<e.length;i++){let l=Object.getOwnPropertyDescriptor(e,String(i));if(!l||!l.enumerable||!("value"in l))throw new Error("Invalid JSON array entry");o.push(Lu(l.value,t,n+1))}return o}let a=Object.getPrototypeOf(e);if(a!==Object.prototype&&a!==null)throw new Error("Not a plain JSON object");let r=Object.create(null);for(let o of Reflect.ownKeys(e)){if(typeof o!="string")throw new Error("Invalid JSON object key");$4(o);let i=Object.getOwnPropertyDescriptor(e,o);if(!i||!i.enumerable||!("value"in i))throw new Error("Invalid JSON object entry");r[o]=Lu(i.value,t,n+1)}return r}finally{t.delete(e)}}function Y_(e){let t=JSON.stringify(e),a=(t.match(/"(?:\\.|[^"\\])*"|[:,]/gs)??[]).reduce((i,l)=>i+(l===":"||l===","?1:0),0),r=H4.encode(t).length+a,o=H4.encode(JSON.stringify({state:e})).length;return r<=20480&&o<=32768}function Lp(e){if(e===null||typeof e!="object"||Array.isArray(e))return null;try{let t=Lu(e);return Y_(t)?t:null}catch{return null}}var Dp=class{constructor(t,n){this.transport=n;this.state=Lp(t),this.status=this.state!==null&&typeof n=="function"?"idle":"unavailable"}transport;state;status;dirty=!1;disposed=!1;ownerToken=null;ownerActive=!1;inFlight=null;timer=null;listeners=new Set;getStatus=()=>this.status;ownerSuspended(){return this.ownerToken!==null&&!this.ownerActive}claimOwner(t){if(this.disposed||this.ownerToken!==null&&this.ownerToken!==t)return null;this.ownerToken=t,this.ownerActive=!0;let n=this.state===null?null:Lp(this.state);return a=>{if(!(n===null||!Object.hasOwn(n,a)))return Lu(n[a])}}releaseOwner(t){this.disposed||this.ownerToken!==t||!this.ownerActive||(this.ownerActive=!1,queueMicrotask(()=>{!this.disposed&&this.ownerToken===t&&!this.ownerActive&&this.dispose()}))}read(t){if(!(this.disposed||this.state===null||!Object.hasOwn(this.state,t)))return Lu(this.state[t])}subscribe=t=>this.disposed?()=>{}:(this.listeners.add(t),()=>{this.listeners.delete(t)});setStatus(t){if(this.status!==t){this.status=t;for(let n of[...this.listeners])if(this.listeners.has(n))try{n()}catch{}}}clearTimer(){this.timer!==null&&(clearTimeout(this.timer),this.timer=null)}edit(t,n){if(this.disposed||this.ownerSuspended()||this.state===null||this.status==="unavailable"||this.status==="failed"||this.status==="unknown"||typeof t!="string"||t.length===0)return!1;let a=Object.assign(Object.create(null),this.state);a[t]=n;let r=Lp(a);return r===null?!1:(this.state=r,this.dirty=!0,this.status!=="saving"&&this.dispatch(),!0)}dispatch(){if(this.disposed||this.ownerSuspended()||!this.dirty||this.state===null||!this.transport||this.inFlight!==null||this.status==="failed"||this.status==="unknown"||this.status==="unavailable")return;let t=Lp(this.state);if(t===null){this.setStatus("failed");return}let n={};this.dirty=!1,this.inFlight=n,this.setStatus("saving"),!(this.disposed||this.ownerSuspended()||this.inFlight!==n)&&(this.timer=setTimeout(()=>this.finish(n,"unknown"),3e4),this.complete(n,t,this.transport))}async complete(t,n,a){let r="unknown";try{r=await a(n)}catch{r="unknown"}this.finish(t,r)}finish(t,n){if(this.disposed||this.ownerSuspended()||this.inFlight!==t)return;this.inFlight=null,this.clearTimer();let a=n==="saved"||n==="failed"?n:"unknown";if(a==="saved"&&this.dirty){this.dispatch();return}this.setStatus(a)}dispose(){this.disposed||(this.disposed=!0,this.ownerActive=!1,this.inFlight=null,this.clearTimer(),this.state=null,this.dirty=!1,this.setStatus("unavailable"),this.listeners.clear())}};function U4(e,t){let n;try{if(t!==null&&typeof t=="object"){let a=t,r=a.saveState;if(typeof r=="function"){let o=r.bind(a);n=async i=>{try{let l=o(i);if(l===null||typeof l!="object"&&typeof l!="function"||typeof l.then!="function")return"unknown";let s=await l;return s==="saved"||s==="failed"?s:"unknown"}catch{return"unknown"}}}}}catch{}return new Dp(e,n)}var G_=500,j4=256*1024,X_=3e4;function I4(e){return typeof e=="string"&&e.length<=j4&&e.trim().length>0&&new TextEncoder().encode(e).byteLength<=j4}function Hg(e){switch(e){case"drafted":case"failed":case"closed":case"unknown":return e;default:return"unknown"}}function q_(e){return e==="sent"||e==="blocked"?e:Hg(e)}function Y4(e){let t;try{if(e&&typeof e=="object"){let o=e,i=o.send,l=o.draft;typeof i=="function"&&typeof l=="function"&&(t={send:i.bind(o),draft:l.bind(o)})}}catch{}let n=!1,a=new Set;function r(o,i){if(n)return Promise.resolve("closed");if(!t)return Promise.resolve("nowhere");if(!I4(i))return Promise.resolve("failed");let l=t[o];return new Promise(s=>{let u=!1,c,p=h=>{u||(u=!0,clearTimeout(c),a.delete(d),s(h))},d=()=>p("unknown");a.add(d),c=setTimeout(d,X_);try{let h=l(i);if(h===null||typeof h!="object"&&typeof h!="function"||typeof h.then!="function"){p("unknown");return}Promise.resolve(h).then(f=>p(o==="send"?q_(f):Hg(f)),d)}catch{d()}})}return{get available(){return!n&&t!==void 0},async send(o,i){if(n)return"closed";if(!t)return"nowhere";if(!I4(o))return"failed";let l=ze(o),s=l||o.length>G_||i?.force!==!0&&o.length>bk,u=await r(s?"draft":"send",o);return l&&u==="drafted"?"blocked":u},async draft(o){let i=await r("draft",o);return i==="nowhere"?i:Hg(i)},dispose(){if(!n){n=!0;for(let o of[...a])o();a.clear(),t=void 0}}}}function G4(e){let t=Y4(e),n=new Set,a=!1,r=!1,o=Object.freeze({available:t.available,status:"idle"});function i(s){let u=!a&&t.available;if(!(o.status===s&&o.available===u)){o=Object.freeze({available:u,status:s});for(let c of[...n])if(n.has(c))try{c()}catch{}}}async function l(s){if(a)return"closed";if(!t.available)return"nowhere";if(r)return"failed";if(r=!0,i("pending"),a)return r=!1,"closed";let u="unknown";try{u=await s()}catch{}return r=!1,a?"unknown":(i(u),u)}return{getSnapshot:()=>o,subscribe(s){return a?()=>{}:(n.add(s),()=>{n.delete(s)})},send(s,u){return l(()=>t.send(s,u))},fill(s){return l(()=>t.draft(s))},dispose(){a||(a=!0,t.dispose(),i(r?"unknown":o.status),n.clear())}}}function V_(e,t){let n=e.trim().toLowerCase().split(/\s+/),a=n.includes("light"),r=n.includes("dark");return r&&!a?!0:a&&!r?!1:t}function X4(e){let t=e.documentElement,n=e.defaultView;if(!n)return()=>{};let a=t.classList.contains("hb-standalone-page"),r=t.classList.contains("dark");t.classList.add("hb-standalone-page");let o=n.matchMedia?.("(prefers-color-scheme: dark)"),i=()=>{let l=n.getComputedStyle(t).colorScheme??"";t.classList.toggle("dark",V_(l,o?.matches??!1))};return i(),o?.addEventListener("change",i),()=>{o?.removeEventListener("change",i),t.classList.toggle("hb-standalone-page",a),t.classList.toggle("dark",r)}}function q4(e,t){let n=e.ownerDocument.defaultView;if(!n)return()=>{};let a=0,r=!1,o=()=>{if(r)return;let l=Math.ceil(e.getBoundingClientRect().height);!Number.isFinite(l)||l<=0||l===a||(a=l,t(l))},i=typeof n.ResizeObserver=="function"?new n.ResizeObserver(o):null;return i?.observe(e),n.addEventListener("resize",o),o(),()=>{r||(r=!0,i?.disconnect(),n.removeEventListener("resize",o))}}var V4=`/* Host declarations win over these zero-specificity defaults.
   Keep the shared GenUI stylesheet as the actual block theme. */
:where(html.hb-standalone-page) {
  color-scheme: light dark;
  --foreground: #1f2328;
  --background: #ffffff;

  /* Older hosts may supply the contract's original variable names
     without the newer Hermes aliases. */
  --ui-text-tertiary: var(
    --muted-foreground,
    color-mix(in srgb, var(--foreground) 70%, transparent)
  );
  --ui-accent: var(--accent, var(--theme-primary, #2f6fed));
  --ui-stroke-tertiary: var(
    --border,
    color-mix(in srgb, var(--foreground) 10%, transparent)
  );
  --ui-bg-card: var(
    --card,
    color-mix(in srgb, var(--foreground) 3%, transparent)
  );

  color: var(--foreground);
  background-color: var(--background);
  font-family: system-ui, sans-serif;
}

:where(html.hb-standalone-page.dark) {
  --foreground: #e6edf3;
  --background: #0d1117;
  --ui-success: #3fb950;
}

/* Use a contrasting accent foreground where the browser supports
   it. Otherwise the shared renderer retains its existing fallback.
   An explicit host foreground token still takes precedence. */
@supports (color: contrast-color(red)) {
  :where(html.hb-standalone-page) {
    --dt-midground-foreground: contrast-color(var(--ui-accent));
  }
}

/* Natural content height, independent of the host viewport.
   A formatting context contains the board's outer margins without
   creating a new containing block for fixed chart overlays. */
:where(html.hb-standalone-page) > body {
  margin: 0;
}

:where(html.hb-standalone-page) #hb-standalone-root {
  display: flow-root;
  box-sizing: border-box;
  min-width: 0;
}

/* Disabled controls retain their labels and data but must not advertise
   an available action. Scope this presentation to standalone pages:
   the shared/native renderer keeps its existing styles. */
html.hb-standalone-page .hb-blocks button:disabled {
  cursor: default;
  transform: none;
  transition: none;
}

/* Quiet action controls, including a disabled Send button. Keep the
   foreground legible rather than fading the entire control. */
html.hb-standalone-page .hb-blocks button:disabled:is(
  .hb-card-action,
  .hb-card-secondary,
  .hb-sug-btn,
  .hb-pill,
  .hb-cal-ask,
  .hb-prep-ask,
  .hb-tr-help
) {
  color: var(--hb-ink-2);
  background: var(--hb-well);
  border-color: var(--hb-line-strong);
  text-decoration: none;
  opacity: 1;
  box-shadow: none;
}

/* Secondary actions retain their quieter, unfilled form. */
html.hb-standalone-page .hb-blocks button.hb-card-secondary:disabled {
  background: transparent;
}

/* These rows still convey meaningful information. Suppress their
   interactive highlight without dimming status or priority colors. */
html.hb-standalone-page .hb-blocks button:disabled:is(
  .hb-task-hit,
  .hb-list-button
) {
  background-color: transparent;
}

/* Standalone acknowledgement presentation.
   Keep these rules outside the shared native form stylesheet. */

html.hb-standalone-page
.hb-standalone-action-feedback:empty {
  margin: 0;
  padding: 0;
}

/* Use the host's theme tokens here: this status area lives
   outside the shared hb-blocks container. */
html.hb-standalone-page
.hb-standalone-action-status:not([data-status="idle"]) {
  box-sizing: border-box;
  max-width: 720px;
  margin: 0 0 12px;
  padding: 12px 14px;
  border: 1px solid var(--ui-stroke-tertiary);
  border-radius: 12px;
  background: var(--ui-bg-card);
  color: var(--foreground);
  overflow-wrap: anywhere;
}

html.hb-standalone-page
.hb-standalone-action-status:not([data-status="idle"])
> .hb-standalone-action-feedback {
  margin: 0;
  font-size: 14px;
  line-height: 1.45;
  font-weight: 500;
}

html.hb-standalone-page
.hb-standalone-action-status:not([data-status="idle"])
> [role="note"] {
  margin: 6px 0 0;
  font-size: 12px;
  line-height: 1.4;
  color: var(--ui-text-tertiary);
}

/* Let the acknowledgement occupy the available width instead
   of competing with the submit button in a narrow flex row. */
html.hb-standalone-page .hb-form-foot {
  flex-wrap: wrap;
  gap: 8px 12px;
  min-width: 0;
}

html.hb-standalone-page
.hb-form-foot > :is(.hb-form-note, [role="note"]) {
  flex: 1 1 100%;
  min-width: 0;
  margin: 0;
  font-size: 12.5px;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

html.hb-standalone-page .hb-form-foot > [role="note"] {
  color: var(--hb-muted);
}

html.hb-standalone-page .hb-form-foot > .hb-form-done {
  min-width: 0;
}

html.hb-standalone-page .hb-form-foot > button {
  flex: 0 1 auto;
  max-width: 100%;
  margin-left: auto;
  overflow-wrap: anywhere;
}

/* A locked form with its own pending or uncertain status
   already explains why submission is unavailable.
   Keep the board-wide connection notice visible. */
html.hb-standalone-page
.hb-form[aria-disabled="true"]
.hb-form-foot:has(> .hb-form-note[role="status"])
> [role="note"] {
  display: none;
}
`;var jg=S(N(),1),$g=new WeakSet;function F_(e){try{return e.defaultView?.hermes}catch{return}}function Z_({doc:e,data:t,target:n,onHeight:a,coordinator:r,persistence:o,remoteImages:i}){return(0,Ug.useLayoutEffect)(()=>X4(e),[e]),(0,Ug.useLayoutEffect)(()=>{if(a)return q4(n,a)},[n,a]),(0,jg.jsx)(D4,{data:t,remoteImages:i,coordinator:r,persistence:o})}function F4(e,t){let n=e.getElementById("hb-standalone-root");if(!n||$g.has(e))return null;let a=n.getAttribute("data-remote-images")==="1",r=e.getElementById("hb-standalone-data"),o=null;if(r?.tagName==="SCRIPT"&&r.getAttribute("type")==="application/json")try{o=JSON.parse(r.textContent??"")}catch{}if(!e.getElementById("hb-standalone-styles")){let f=e.createElement("style");f.id="hb-standalone-styles",f.textContent=V4+`
`+Ww,e.head.append(f)}let i=(0,K4.createRoot)(n),l=_u(o)?void 0:F_(e),s=G4(l),u=U4(B4(e,o),l),c=e.defaultView;$g.add(e);let p=()=>{u.dispose(),s.dispose()};c?.addEventListener("pagehide",p);let d=!1,h={render(f){i.render(f)},unmount(){if(!d){d=!0,c?.removeEventListener("pagehide",p),p();try{i.unmount()}finally{$g.delete(e)}}}};try{i.render((0,jg.jsx)(Z_,{doc:e,data:o,target:n,onHeight:t,coordinator:s,persistence:u,remoteImages:a}))}catch(f){throw h.unmount(),f}return h}F4(document);})();
