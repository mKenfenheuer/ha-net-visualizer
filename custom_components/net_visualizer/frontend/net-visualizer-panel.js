var x5=Object.defineProperty;var s5=Object.getOwnPropertyDescriptor;var n=(r,V,C,H)=>{for(var L=H>1?void 0:H?s5(V,C):V,e=r.length-1,M;e>=0;e--)(M=r[e])&&(L=(H?M(V,C,L):M(L))||L);return H&&L&&x5(V,C,L),L};var e1=globalThis,t1=e1.ShadowRoot&&(e1.ShadyCSS===void 0||e1.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,h1=Symbol(),G1=new WeakMap,K=class{constructor(V,C,H){if(this._$cssResult$=!0,H!==h1)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=V,this.t=C}get styleSheet(){let V=this.o,C=this.t;if(t1&&V===void 0){let H=C!==void 0&&C.length===1;H&&(V=G1.get(C)),V===void 0&&((this.o=V=new CSSStyleSheet).replaceSync(this.cssText),H&&G1.set(C,V))}return V}toString(){return this.cssText}},U1=r=>new K(typeof r=="string"?r:r+"",void 0,h1),P=(r,...V)=>{let C=r.length===1?r[0]:V.reduce((H,L,e)=>H+(M=>{if(M._$cssResult$===!0)return M.cssText;if(typeof M=="number")return M;throw Error("Value passed to 'css' function must be a 'css' function result: "+M+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(L)+r[e+1],r[0]);return new K(C,r,h1)},Q1=(r,V)=>{if(t1)r.adoptedStyleSheets=V.map(C=>C instanceof CSSStyleSheet?C:C.styleSheet);else for(let C of V){let H=document.createElement("style"),L=e1.litNonce;L!==void 0&&H.setAttribute("nonce",L),H.textContent=C.cssText,r.appendChild(H)}},g1=t1?r=>r:r=>r instanceof CSSStyleSheet?(V=>{let C="";for(let H of V.cssRules)C+=H.cssText;return U1(C)})(r):r;var{is:Z5,defineProperty:u5,getOwnPropertyDescriptor:c5,getOwnPropertyNames:S5,getOwnPropertySymbols:h5,getPrototypeOf:g5}=Object,i1=globalThis,K1=i1.trustedTypes,O5=K1?K1.emptyScript:"",f5=i1.reactiveElementPolyfillSupport,q=(r,V)=>r,j={toAttribute(r,V){switch(V){case Boolean:r=r?O5:null;break;case Object:case Array:r=r==null?r:JSON.stringify(r)}return r},fromAttribute(r,V){let C=r;switch(V){case Boolean:C=r!==null;break;case Number:C=r===null?null:Number(r);break;case Object:case Array:try{C=JSON.parse(r)}catch{C=null}}return C}},o1=(r,V)=>!Z5(r,V),q1={attribute:!0,type:String,converter:j,reflect:!1,useDefault:!1,hasChanged:o1};Symbol.metadata??=Symbol("metadata"),i1.litPropertyMetadata??=new WeakMap;var T=class extends HTMLElement{static addInitializer(V){this._$Ei(),(this.l??=[]).push(V)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(V,C=q1){if(C.state&&(C.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(V)&&((C=Object.create(C)).wrapped=!0),this.elementProperties.set(V,C),!C.noAccessor){let H=Symbol(),L=this.getPropertyDescriptor(V,H,C);L!==void 0&&u5(this.prototype,V,L)}}static getPropertyDescriptor(V,C,H){let{get:L,set:e}=c5(this.prototype,V)??{get(){return this[C]},set(M){this[C]=M}};return{get:L,set(M){let t=L?.call(this);e?.call(this,M),this.requestUpdate(V,t,H)},configurable:!0,enumerable:!0}}static getPropertyOptions(V){return this.elementProperties.get(V)??q1}static _$Ei(){if(this.hasOwnProperty(q("elementProperties")))return;let V=g5(this);V.finalize(),V.l!==void 0&&(this.l=[...V.l]),this.elementProperties=new Map(V.elementProperties)}static finalize(){if(this.hasOwnProperty(q("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(q("properties"))){let C=this.properties,H=[...S5(C),...h5(C)];for(let L of H)this.createProperty(L,C[L])}let V=this[Symbol.metadata];if(V!==null){let C=litPropertyMetadata.get(V);if(C!==void 0)for(let[H,L]of C)this.elementProperties.set(H,L)}this._$Eh=new Map;for(let[C,H]of this.elementProperties){let L=this._$Eu(C,H);L!==void 0&&this._$Eh.set(L,C)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(V){let C=[];if(Array.isArray(V)){let H=new Set(V.flat(1/0).reverse());for(let L of H)C.unshift(g1(L))}else V!==void 0&&C.push(g1(V));return C}static _$Eu(V,C){let H=C.attribute;return H===!1?void 0:typeof H=="string"?H:typeof V=="string"?V.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(V=>this.enableUpdating=V),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(V=>V(this))}addController(V){(this._$EO??=new Set).add(V),this.renderRoot!==void 0&&this.isConnected&&V.hostConnected?.()}removeController(V){this._$EO?.delete(V)}_$E_(){let V=new Map,C=this.constructor.elementProperties;for(let H of C.keys())this.hasOwnProperty(H)&&(V.set(H,this[H]),delete this[H]);V.size>0&&(this._$Ep=V)}createRenderRoot(){let V=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Q1(V,this.constructor.elementStyles),V}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(V=>V.hostConnected?.())}enableUpdating(V){}disconnectedCallback(){this._$EO?.forEach(V=>V.hostDisconnected?.())}attributeChangedCallback(V,C,H){this._$AK(V,H)}_$ET(V,C){let H=this.constructor.elementProperties.get(V),L=this.constructor._$Eu(V,H);if(L!==void 0&&H.reflect===!0){let e=(H.converter?.toAttribute!==void 0?H.converter:j).toAttribute(C,H.type);this._$Em=V,e==null?this.removeAttribute(L):this.setAttribute(L,e),this._$Em=null}}_$AK(V,C){let H=this.constructor,L=H._$Eh.get(V);if(L!==void 0&&this._$Em!==L){let e=H.getPropertyOptions(L),M=typeof e.converter=="function"?{fromAttribute:e.converter}:e.converter?.fromAttribute!==void 0?e.converter:j;this._$Em=L;let t=M.fromAttribute(C,e.type);this[L]=t??this._$Ej?.get(L)??t,this._$Em=null}}requestUpdate(V,C,H,L=!1,e){if(V!==void 0){let M=this.constructor;if(L===!1&&(e=this[V]),H??=M.getPropertyOptions(V),!((H.hasChanged??o1)(e,C)||H.useDefault&&H.reflect&&e===this._$Ej?.get(V)&&!this.hasAttribute(M._$Eu(V,H))))return;this.C(V,C,H)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(V,C,{useDefault:H,reflect:L,wrapped:e},M){H&&!(this._$Ej??=new Map).has(V)&&(this._$Ej.set(V,M??C??this[V]),e!==!0||M!==void 0)||(this._$AL.has(V)||(this.hasUpdated||H||(C=void 0),this._$AL.set(V,C)),L===!0&&this._$Em!==V&&(this._$Eq??=new Set).add(V))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(C){Promise.reject(C)}let V=this.scheduleUpdate();return V!=null&&await V,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[L,e]of this._$Ep)this[L]=e;this._$Ep=void 0}let H=this.constructor.elementProperties;if(H.size>0)for(let[L,e]of H){let{wrapped:M}=e,t=this[L];M!==!0||this._$AL.has(L)||t===void 0||this.C(L,void 0,e,t)}}let V=!1,C=this._$AL;try{V=this.shouldUpdate(C),V?(this.willUpdate(C),this._$EO?.forEach(H=>H.hostUpdate?.()),this.update(C)):this._$EM()}catch(H){throw V=!1,this._$EM(),H}V&&this._$AE(C)}willUpdate(V){}_$AE(V){this._$EO?.forEach(C=>C.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(V)),this.updated(V)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(V){return!0}update(V){this._$Eq&&=this._$Eq.forEach(C=>this._$ET(C,this[C])),this._$EM()}updated(V){}firstUpdated(V){}};T.elementStyles=[],T.shadowRootOptions={mode:"open"},T[q("elementProperties")]=new Map,T[q("finalized")]=new Map,f5?.({ReactiveElement:T}),(i1.reactiveElementVersions??=[]).push("2.1.2");var _1=globalThis,j1=r=>r,a1=_1.trustedTypes,X1=a1?a1.createPolicy("lit-html",{createHTML:r=>r}):void 0,L2="$lit$",$=`lit$${Math.random().toFixed(9).slice(2)}$`,M2="?"+$,k5=`<${M2}>`,W=document,Y=()=>W.createComment(""),J=r=>r===null||typeof r!="object"&&typeof r!="function",B1=Array.isArray,b5=r=>B1(r)||typeof r?.[Symbol.iterator]=="function",O1=`[ 	
\f\r]`,X=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Y1=/-->/g,J1=/>/g,D=RegExp(`>|${O1}(?:([^\\s"'>=/]+)(${O1}*=${O1}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),C2=/'/g,H2=/"/g,r2=/^(?:script|style|textarea|title)$/i,P1=r=>(V,...C)=>({_$litType$:r,strings:V,values:C}),d=P1(1),h=P1(2),V3=P1(3),I=Symbol.for("lit-noChange"),a=Symbol.for("lit-nothing"),V2=new WeakMap,N=W.createTreeWalker(W,129);function e2(r,V){if(!B1(r)||!r.hasOwnProperty("raw"))throw Error("invalid template strings array");return X1!==void 0?X1.createHTML(V):V}var w5=(r,V)=>{let C=r.length-1,H=[],L,e=V===2?"<svg>":V===3?"<math>":"",M=X;for(let t=0;t<C;t++){let i=r[t],m,p,A=-1,o=0;for(;o<i.length&&(M.lastIndex=o,p=M.exec(i),p!==null);)o=M.lastIndex,M===X?p[1]==="!--"?M=Y1:p[1]!==void 0?M=J1:p[2]!==void 0?(r2.test(p[2])&&(L=RegExp("</"+p[2],"g")),M=D):p[3]!==void 0&&(M=D):M===D?p[0]===">"?(M=L??X,A=-1):p[1]===void 0?A=-2:(A=M.lastIndex-p[2].length,m=p[1],M=p[3]===void 0?D:p[3]==='"'?H2:C2):M===H2||M===C2?M=D:M===Y1||M===J1?M=X:(M=D,L=void 0);let l=M===D&&r[t+1].startsWith("/>")?" ":"";e+=M===X?i+k5:A>=0?(H.push(m),i.slice(0,A)+L2+i.slice(A)+$+l):i+$+(A===-2?t:l)}return[e2(r,e+(r[C]||"<?>")+(V===2?"</svg>":V===3?"</math>":"")),H]},C1=class r{constructor({strings:V,_$litType$:C},H){let L;this.parts=[];let e=0,M=0,t=V.length-1,i=this.parts,[m,p]=w5(V,C);if(this.el=r.createElement(m,H),N.currentNode=this.el.content,C===2||C===3){let A=this.el.content.firstChild;A.replaceWith(...A.childNodes)}for(;(L=N.nextNode())!==null&&i.length<t;){if(L.nodeType===1){if(L.hasAttributes())for(let A of L.getAttributeNames())if(A.endsWith(L2)){let o=p[M++],l=L.getAttribute(A).split($),v=/([.?@])?(.*)/.exec(o);i.push({type:1,index:e,name:v[2],strings:l,ctor:v[1]==="."?k1:v[1]==="?"?b1:v[1]==="@"?w1:U}),L.removeAttribute(A)}else A.startsWith($)&&(i.push({type:6,index:e}),L.removeAttribute(A));if(r2.test(L.tagName)){let A=L.textContent.split($),o=A.length-1;if(o>0){L.textContent=a1?a1.emptyScript:"";for(let l=0;l<o;l++)L.append(A[l],Y()),N.nextNode(),i.push({type:2,index:++e});L.append(A[o],Y())}}}else if(L.nodeType===8)if(L.data===M2)i.push({type:2,index:e});else{let A=-1;for(;(A=L.data.indexOf($,A+1))!==-1;)i.push({type:7,index:e}),A+=$.length-1}e++}}static createElement(V,C){let H=W.createElement("template");return H.innerHTML=V,H}};function G(r,V,C=r,H){if(V===I)return V;let L=H!==void 0?C._$Co?.[H]:C._$Cl,e=J(V)?void 0:V._$litDirective$;return L?.constructor!==e&&(L?._$AO?.(!1),e===void 0?L=void 0:(L=new e(r),L._$AT(r,C,H)),H!==void 0?(C._$Co??=[])[H]=L:C._$Cl=L),L!==void 0&&(V=G(r,L._$AS(r,V.values),L,H)),V}var f1=class{constructor(V,C){this._$AV=[],this._$AN=void 0,this._$AD=V,this._$AM=C}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(V){let{el:{content:C},parts:H}=this._$AD,L=(V?.creationScope??W).importNode(C,!0);N.currentNode=L;let e=N.nextNode(),M=0,t=0,i=H[0];for(;i!==void 0;){if(M===i.index){let m;i.type===2?m=new H1(e,e.nextSibling,this,V):i.type===1?m=new i.ctor(e,i.name,i.strings,this,V):i.type===6&&(m=new y1(e,this,V)),this._$AV.push(m),i=H[++t]}M!==i?.index&&(e=N.nextNode(),M++)}return N.currentNode=W,L}p(V){let C=0;for(let H of this._$AV)H!==void 0&&(H.strings!==void 0?(H._$AI(V,H,C),C+=H.strings.length-2):H._$AI(V[C])),C++}},H1=class r{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(V,C,H,L){this.type=2,this._$AH=a,this._$AN=void 0,this._$AA=V,this._$AB=C,this._$AM=H,this.options=L,this._$Cv=L?.isConnected??!0}get parentNode(){let V=this._$AA.parentNode,C=this._$AM;return C!==void 0&&V?.nodeType===11&&(V=C.parentNode),V}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(V,C=this){V=G(this,V,C),J(V)?V===a||V==null||V===""?(this._$AH!==a&&this._$AR(),this._$AH=a):V!==this._$AH&&V!==I&&this._(V):V._$litType$!==void 0?this.$(V):V.nodeType!==void 0?this.T(V):b5(V)?this.k(V):this._(V)}O(V){return this._$AA.parentNode.insertBefore(V,this._$AB)}T(V){this._$AH!==V&&(this._$AR(),this._$AH=this.O(V))}_(V){this._$AH!==a&&J(this._$AH)?this._$AA.nextSibling.data=V:this.T(W.createTextNode(V)),this._$AH=V}$(V){let{values:C,_$litType$:H}=V,L=typeof H=="number"?this._$AC(V):(H.el===void 0&&(H.el=C1.createElement(e2(H.h,H.h[0]),this.options)),H);if(this._$AH?._$AD===L)this._$AH.p(C);else{let e=new f1(L,this),M=e.u(this.options);e.p(C),this.T(M),this._$AH=e}}_$AC(V){let C=V2.get(V.strings);return C===void 0&&V2.set(V.strings,C=new C1(V)),C}k(V){B1(this._$AH)||(this._$AH=[],this._$AR());let C=this._$AH,H,L=0;for(let e of V)L===C.length?C.push(H=new r(this.O(Y()),this.O(Y()),this,this.options)):H=C[L],H._$AI(e),L++;L<C.length&&(this._$AR(H&&H._$AB.nextSibling,L),C.length=L)}_$AR(V=this._$AA.nextSibling,C){for(this._$AP?.(!1,!0,C);V!==this._$AB;){let H=j1(V).nextSibling;j1(V).remove(),V=H}}setConnected(V){this._$AM===void 0&&(this._$Cv=V,this._$AP?.(V))}},U=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(V,C,H,L,e){this.type=1,this._$AH=a,this._$AN=void 0,this.element=V,this.name=C,this._$AM=L,this.options=e,H.length>2||H[0]!==""||H[1]!==""?(this._$AH=Array(H.length-1).fill(new String),this.strings=H):this._$AH=a}_$AI(V,C=this,H,L){let e=this.strings,M=!1;if(e===void 0)V=G(this,V,C,0),M=!J(V)||V!==this._$AH&&V!==I,M&&(this._$AH=V);else{let t=V,i,m;for(V=e[0],i=0;i<e.length-1;i++)m=G(this,t[H+i],C,i),m===I&&(m=this._$AH[i]),M||=!J(m)||m!==this._$AH[i],m===a?V=a:V!==a&&(V+=(m??"")+e[i+1]),this._$AH[i]=m}M&&!L&&this.j(V)}j(V){V===a?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,V??"")}},k1=class extends U{constructor(){super(...arguments),this.type=3}j(V){this.element[this.name]=V===a?void 0:V}},b1=class extends U{constructor(){super(...arguments),this.type=4}j(V){this.element.toggleAttribute(this.name,!!V&&V!==a)}},w1=class extends U{constructor(V,C,H,L,e){super(V,C,H,L,e),this.type=5}_$AI(V,C=this){if((V=G(this,V,C,0)??a)===I)return;let H=this._$AH,L=V===a&&H!==a||V.capture!==H.capture||V.once!==H.once||V.passive!==H.passive,e=V!==a&&(H===a||L);L&&this.element.removeEventListener(this.name,this,H),e&&this.element.addEventListener(this.name,this,V),this._$AH=V}handleEvent(V){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,V):this._$AH.handleEvent(V)}},y1=class{constructor(V,C,H){this.element=V,this.type=6,this._$AN=void 0,this._$AM=C,this.options=H}get _$AU(){return this._$AM._$AU}_$AI(V){G(this,V)}};var y5=_1.litHtmlPolyfillSupport;y5?.(C1,H1),(_1.litHtmlVersions??=[]).push("3.3.3");var t2=(r,V,C)=>{let H=C?.renderBefore??V,L=H._$litPart$;if(L===void 0){let e=C?.renderBefore??null;H._$litPart$=L=new H1(V.insertBefore(Y(),e),e,void 0,C??{})}return L._$AI(r),L};var T1=globalThis,k=class extends T{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let V=super.createRenderRoot();return this.renderOptions.renderBefore??=V.firstChild,V}update(V){let C=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(V),this._$Do=t2(C,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return I}};k._$litElement$=!0,k.finalized=!0,T1.litElementHydrateSupport?.({LitElement:k});var _5=T1.litElementPolyfillSupport;_5?.({LitElement:k});(T1.litElementVersions??=[]).push("4.2.2");var E=r=>(V,C)=>{C!==void 0?C.addInitializer(()=>{customElements.define(r,V)}):customElements.define(r,V)};var B5={attribute:!0,type:String,converter:j,reflect:!1,hasChanged:o1},P5=(r=B5,V,C)=>{let{kind:H,metadata:L}=C,e=globalThis.litPropertyMetadata.get(L);if(e===void 0&&globalThis.litPropertyMetadata.set(L,e=new Map),H==="setter"&&((r=Object.create(r)).wrapped=!0),e.set(C.name,r),H==="accessor"){let{name:M}=C;return{set(t){let i=V.get.call(this);V.set.call(this,t),this.requestUpdate(M,i,r,!0,t)},init(t){return t!==void 0&&this.C(M,void 0,r,t),t}}}if(H==="setter"){let{name:M}=C;return function(t){let i=this[M];V.call(this,t),this.requestUpdate(M,i,r,!0,t)}}throw Error("Unsupported decorator location: "+H)};function s(r){return(V,C)=>typeof C=="object"?P5(r,V,C):((H,L,e)=>{let M=L.hasOwnProperty(e);return L.constructor.createProperty(e,H),M?Object.getOwnPropertyDescriptor(L,e):void 0})(r,V,C)}function x(r){return s({...r,state:!0,attribute:!1})}var z=(r,V,C)=>(C.configurable=!0,C.enumerable=!0,Reflect.decorate&&typeof V!="object"&&Object.defineProperty(r,V,C),C);function A1(r,V){return(C,H,L)=>{let e=M=>M.renderRoot?.querySelector(r)??null;if(V){let{get:M,set:t}=typeof H=="object"?C:L??(()=>{let i=Symbol();return{get(){return this[i]},set(m){this[i]=m}}})();return z(C,H,{get(){let i=M.call(this);return i===void 0&&(i=e(this),(i!==null||this.hasUpdated)&&t.call(this,i)),i}})}return z(C,H,{get(){return e(this)}})}}var i2="M4.93,4.93C3.12,6.74 2,9.24 2,12C2,14.76 3.12,17.26 4.93,19.07L6.34,17.66C4.89,16.22 4,14.22 4,12C4,9.79 4.89,7.78 6.34,6.34L4.93,4.93M19.07,4.93L17.66,6.34C19.11,7.78 20,9.79 20,12C20,14.22 19.11,16.22 17.66,17.66L19.07,19.07C20.88,17.26 22,14.76 22,12C22,9.24 20.88,6.74 19.07,4.93M7.76,7.76C6.67,8.85 6,10.35 6,12C6,13.65 6.67,15.15 7.76,16.24L9.17,14.83C8.45,14.11 8,13.11 8,12C8,10.89 8.45,9.89 9.17,9.17L7.76,7.76M16.24,7.76L14.83,9.17C15.55,9.89 16,10.89 16,12C16,13.11 15.55,14.11 14.83,14.83L16.24,16.24C17.33,15.15 18,13.65 18,12C18,10.35 17.33,8.85 16.24,7.76M12,10A2,2 0 0,0 10,12A2,2 0 0,0 12,14A2,2 0 0,0 14,12A2,2 0 0,0 12,10Z";var o2="M4.93,3.93C3.12,5.74 2,8.24 2,11C2,13.76 3.12,16.26 4.93,18.07L6.34,16.66C4.89,15.22 4,13.22 4,11C4,8.79 4.89,6.78 6.34,5.34L4.93,3.93M19.07,3.93L17.66,5.34C19.11,6.78 20,8.79 20,11C20,13.22 19.11,15.22 17.66,16.66L19.07,18.07C20.88,16.26 22,13.76 22,11C22,8.24 20.88,5.74 19.07,3.93M7.76,6.76C6.67,7.85 6,9.35 6,11C6,12.65 6.67,14.15 7.76,15.24L9.17,13.83C8.45,13.11 8,12.11 8,11C8,9.89 8.45,8.89 9.17,8.17L7.76,6.76M16.24,6.76L14.83,8.17C15.55,8.89 16,9.89 16,11C16,12.11 15.55,13.11 14.83,13.83L16.24,15.24C17.33,14.15 18,12.65 18,11C18,9.35 17.33,7.85 16.24,6.76M12,9A2,2 0 0,0 10,11A2,2 0 0,0 12,13A2,2 0 0,0 14,11A2,2 0 0,0 12,9M11,15V19H10A1,1 0 0,0 9,20H2V22H9A1,1 0 0,0 10,23H14A1,1 0 0,0 15,22H22V20H15A1,1 0 0,0 14,19H13V15H11Z";var d1="M19,18.31V20A2,2 0 0,1 17,22H7A2,2 0 0,1 5,20V16.3C4.54,16.12 3.95,16 3,16A1,1 0 0,1 2,15A1,1 0 0,1 3,14C3.82,14 4.47,14.08 5,14.21V12.3C4.54,12.12 3.95,12 3,12A1,1 0 0,1 2,11A1,1 0 0,1 3,10C3.82,10 4.47,10.08 5,10.21V8.3C4.54,8.12 3.95,8 3,8A1,1 0 0,1 2,7A1,1 0 0,1 3,6C3.82,6 4.47,6.08 5,6.21V4A2,2 0 0,1 7,2H17A2,2 0 0,1 19,4V6.16C20.78,6.47 21.54,7.13 21.71,7.29C22.1,7.68 22.1,8.32 21.71,8.71C21.32,9.1 20.8,9.09 20.29,8.71V8.71C20.29,8.71 19.25,8 17,8C15.74,8 14.91,8.41 13.95,8.9C12.91,9.41 11.74,10 10,10C9.64,10 9.31,10 9,9.96V7.95C9.3,8 9.63,8 10,8C11.26,8 12.09,7.59 13.05,7.11C14.09,6.59 15.27,6 17,6V4H7V20H17V18C18.5,18 18.97,18.29 19,18.31M17,10C15.27,10 14.09,10.59 13.05,11.11C12.09,11.59 11.26,12 10,12C9.63,12 9.3,12 9,11.95V13.96C9.31,14 9.64,14 10,14C11.74,14 12.91,13.41 13.95,12.9C14.91,12.42 15.74,12 17,12C19.25,12 20.29,12.71 20.29,12.71V12.71C20.8,13.1 21.32,13.1 21.71,12.71C22.1,12.32 22.1,11.69 21.71,11.29C21.5,11.08 20.25,10 17,10M17,14C15.27,14 14.09,14.59 13.05,15.11C12.09,15.59 11.26,16 10,16C9.63,16 9.3,16 9,15.95V17.96C9.31,18 9.64,18 10,18C11.74,18 12.91,17.41 13.95,16.9C14.91,16.42 15.74,16 17,16C19.25,16 20.29,16.71 20.29,16.71V16.71C20.8,17.1 21.32,17.1 21.71,16.71C22.1,16.32 22.1,15.69 21.71,15.29C21.5,15.08 20.25,14 17,14Z";var a2="M13 14H11V9H13M13 18H11V16H13M1 21H23L12 2L1 21Z";var A2="M13,13H11V7H13M13,17H11V15H13M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z";var d2="M16.67 4H15V2H9V4H7.33A1.34 1.34 0 0 0 6 5.33V20.67A1.34 1.34 0 0 0 7.33 22H16.67A1.34 1.34 0 0 0 18 20.67V5.33A1.34 1.34 0 0 0 16.67 4M12.58 15.64L12 16.17L11.42 15.64C9.36 13.77 8 12.54 8 11A2.18 2.18 0 0 1 10.2 8.8A2.4 2.4 0 0 1 12 9.63A2.4 2.4 0 0 1 13.8 8.8A2.18 2.18 0 0 1 16 11C16 12.54 14.64 13.77 12.58 15.64Z";var p2="M21,19V20H3V19L5,17V11C5,7.9 7.03,5.17 10,4.29C10,4.19 10,4.1 10,4A2,2 0 0,1 12,2A2,2 0 0,1 14,4C14,4.1 14,4.19 14,4.29C16.97,5.17 19,7.9 19,11V17L21,19M14,21A2,2 0 0,1 12,23A2,2 0 0,1 10,21M19.75,3.19L18.33,4.61C20.04,6.3 21,8.6 21,11H23C23,8.07 21.84,5.25 19.75,3.19M1,11H3C3,8.6 3.96,6.3 5.67,4.61L4.25,3.19C2.16,5.25 1,8.07 1,11Z";var n2="M20 19V3H4V19H2V21H22V19H20M16 9H18V11H16V9M14 11H6V9H14V11M18 7H16V5H18V7M14 5V7H6V5H14M6 19V13H14V14.82C13.55 15.14 13.25 15.66 13.25 16.25C13.25 17.22 14.03 18 15 18S16.75 17.22 16.75 16.25C16.75 15.66 16.45 15.13 16 14.82V13H18V19H6Z";var m2="M20 20.5C20 21.3 19.3 22 18.5 22H13C12.6 22 12.3 21.9 12 21.6L8 17.4L8.7 16.6C8.9 16.4 9.2 16.3 9.5 16.3H9.7L12 18V9C12 8.4 12.4 8 13 8S14 8.4 14 9V13.5L15.2 13.6L19.1 15.8C19.6 16 20 16.6 20 17.1V20.5M20 2H4C2.9 2 2 2.9 2 4V12C2 13.1 2.9 14 4 14H8V12H4V4H20V12H18V14H20C21.1 14 22 13.1 22 12V4C22 2.9 21.1 2 20 2Z";var l2="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z";var v2="M7.41,15.41L12,10.83L16.59,15.41L18,14L12,8L6,14L7.41,15.41Z";var x2="M6,4H18V5H21V7H18V9H21V11H18V13H21V15H18V17H21V19H18V20H6V19H3V17H6V15H3V13H6V11H3V9H6V7H3V5H6V4M11,15V18H12V15H11M13,15V18H14V15H13M15,15V18H16V15H15Z";var p1="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z";var s2="M19,21H8V7H19M19,5H8A2,2 0 0,0 6,7V21A2,2 0 0,0 8,23H19A2,2 0 0,0 21,21V7A2,2 0 0,0 19,5M16,1H4A2,2 0 0,0 2,3V17H4V3H16V1Z";var Z2="M12,8A4,4 0 0,1 16,12A4,4 0 0,1 12,16A4,4 0 0,1 8,12A4,4 0 0,1 12,8M3.05,13H1V11H3.05C3.5,6.83 6.83,3.5 11,3.05V1H13V3.05C17.17,3.5 20.5,6.83 20.95,11H23V13H20.95C20.5,17.17 17.17,20.5 13,20.95V23H11V20.95C6.83,20.5 3.5,17.17 3.05,13M12,5A7,7 0 0,0 5,12A7,7 0 0,0 12,19A7,7 0 0,0 19,12A7,7 0 0,0 12,5Z";var R1="M12,3C10.89,3 10,3.89 10,5H3V19H2V21H22V19H21V5C21,3.89 20.11,3 19,3H12M12,5H19V19H12V5M5,11H7V13H5V11Z";var u2="M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9M12,17A5,5 0 0,1 7,12A5,5 0 0,1 12,7A5,5 0 0,1 17,12A5,5 0 0,1 12,17M12,4.5C7,4.5 2.73,7.61 1,12C2.73,16.39 7,19.5 12,19.5C17,19.5 21.27,16.39 23,12C21.27,7.61 17,4.5 12,4.5Z";var c2="M12 1A2.5 2.5 0 0 0 9.5 3.5A2.5 2.5 0 0 0 11 5.79V7H7A2 2 0 0 0 5 9V9.71A2.5 2.5 0 0 0 3.5 12A2.5 2.5 0 0 0 5 14.29V15H4A2 2 0 0 0 2 17V18.21A2.5 2.5 0 0 0 .5 20.5A2.5 2.5 0 0 0 3 23A2.5 2.5 0 0 0 5.5 20.5A2.5 2.5 0 0 0 4 18.21V17H8V18.21A2.5 2.5 0 0 0 6.5 20.5A2.5 2.5 0 0 0 9 23A2.5 2.5 0 0 0 11.5 20.5A2.5 2.5 0 0 0 10 18.21V17A2 2 0 0 0 8 15H7V14.29A2.5 2.5 0 0 0 8.5 12A2.5 2.5 0 0 0 7 9.71V9H17V9.71A2.5 2.5 0 0 0 15.5 12A2.5 2.5 0 0 0 17 14.29V15H16A2 2 0 0 0 14 17V18.21A2.5 2.5 0 0 0 12.5 20.5A2.5 2.5 0 0 0 15 23A2.5 2.5 0 0 0 17.5 20.5A2.5 2.5 0 0 0 16 18.21V17H20V18.21A2.5 2.5 0 0 0 18.5 20.5A2.5 2.5 0 0 0 21 23A2.5 2.5 0 0 0 23.5 20.5A2.5 2.5 0 0 0 22 18.21V17A2 2 0 0 0 20 15H19V14.29A2.5 2.5 0 0 0 20.5 12A2.5 2.5 0 0 0 19 9.71V9A2 2 0 0 0 17 7H13V5.79A2.5 2.5 0 0 0 14.5 3.5A2.5 2.5 0 0 0 12 1M12 2.5A1 1 0 0 1 13 3.5A1 1 0 0 1 12 4.5A1 1 0 0 1 11 3.5A1 1 0 0 1 12 2.5M6 11A1 1 0 0 1 7 12A1 1 0 0 1 6 13A1 1 0 0 1 5 12A1 1 0 0 1 6 11M18 11A1 1 0 0 1 19 12A1 1 0 0 1 18 13A1 1 0 0 1 17 12A1 1 0 0 1 18 11M3 19.5A1 1 0 0 1 4 20.5A1 1 0 0 1 3 21.5A1 1 0 0 1 2 20.5A1 1 0 0 1 3 19.5M9 19.5A1 1 0 0 1 10 20.5A1 1 0 0 1 9 21.5A1 1 0 0 1 8 20.5A1 1 0 0 1 9 19.5M15 19.5A1 1 0 0 1 16 20.5A1 1 0 0 1 15 21.5A1 1 0 0 1 14 20.5A1 1 0 0 1 15 19.5M21 19.5A1 1 0 0 1 22 20.5A1 1 0 0 1 21 21.5A1 1 0 0 1 20 20.5A1 1 0 0 1 21 19.5Z",S2="M12,11A1,1 0 0,0 11,12A1,1 0 0,0 12,13A1,1 0 0,0 13,12A1,1 0 0,0 12,11M12.5,2C17,2 17.11,5.57 14.75,6.75C13.76,7.24 13.32,8.29 13.13,9.22C13.61,9.42 14.03,9.73 14.35,10.13C18.05,8.13 22.03,8.92 22.03,12.5C22.03,17 18.46,17.1 17.28,14.73C16.78,13.74 15.72,13.3 14.79,13.11C14.59,13.59 14.28,14 13.88,14.34C15.87,18.03 15.08,22 11.5,22C7,22 6.91,18.42 9.27,17.24C10.25,16.75 10.69,15.71 10.89,14.79C10.4,14.59 9.97,14.27 9.65,13.87C5.96,15.85 2,15.07 2,11.5C2,7 5.56,6.89 6.74,9.26C7.24,10.25 8.29,10.68 9.22,10.87C9.41,10.39 9.73,9.97 10.14,9.65C8.15,5.96 8.94,2 12.5,2Z";var h2="M6,13H18V11H6M3,6V8H21V6M10,18H14V16H10V18Z";var g2="M17 4H20C21.1 4 22 4.9 22 6V8H20V6H17V4M4 8V6H7V4H4C2.9 4 2 4.9 2 6V8H4M20 16V18H17V20H20C21.1 20 22 19.1 22 18V16H20M7 18H4V16H2V18C2 19.1 2.9 20 4 20H7V18M16 10V14H8V10H16M18 8H6V16H18V8Z";var O2="M7,5H21V7H7V5M7,13V11H21V13H7M4,4.5A1.5,1.5 0 0,1 5.5,6A1.5,1.5 0 0,1 4,7.5A1.5,1.5 0 0,1 2.5,6A1.5,1.5 0 0,1 4,4.5M4,10.5A1.5,1.5 0 0,1 5.5,12A1.5,1.5 0 0,1 4,13.5A1.5,1.5 0 0,1 2.5,12A1.5,1.5 0 0,1 4,10.5M7,19V17H21V19H7M4,16.5A1.5,1.5 0 0,1 5.5,18A1.5,1.5 0 0,1 4,19.5A1.5,1.5 0 0,1 2.5,18A1.5,1.5 0 0,1 4,16.5Z";var n1="M13 5C15.21 5 17 6.79 17 9C17 10.5 16.2 11.77 15 12.46V11.24C15.61 10.69 16 9.89 16 9C16 7.34 14.66 6 13 6S10 7.34 10 9C10 9.89 10.39 10.69 11 11.24V12.46C9.8 11.77 9 10.5 9 9C9 6.79 10.79 5 13 5M20 20.5C19.97 21.32 19.32 21.97 18.5 22H13C12.62 22 12.26 21.85 12 21.57L8 17.37L8.74 16.6C8.93 16.39 9.2 16.28 9.5 16.28H9.7L12 18V9C12 8.45 12.45 8 13 8S14 8.45 14 9V13.47L15.21 13.6L19.15 15.79C19.68 16.03 20 16.56 20 17.14V20.5M20 2H4C2.9 2 2 2.9 2 4V12C2 13.11 2.9 14 4 14H8V12L4 12L4 4H20L20 12H18V14H20V13.96L20.04 14C21.13 14 22 13.09 22 12V4C22 2.9 21.11 2 20 2Z";var f2="M11,18H13V16H11V18M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,6A4,4 0 0,0 8,10H10A2,2 0 0,1 12,8A2,2 0 0,1 14,10C14,12 11,11.75 11,15H13C13,12.75 16,12.5 16,10A4,4 0 0,0 12,6Z";var k2="M21.8,13H20V21H13V17.67L15.79,14.88L16.5,15C17.66,15 18.6,14.06 18.6,12.9C18.6,11.74 17.66,10.8 16.5,10.8A2.1,2.1 0 0,0 14.4,12.9L14.5,13.61L13,15.13V9.65C13.66,9.29 14.1,8.6 14.1,7.8A2.1,2.1 0 0,0 12,5.7A2.1,2.1 0 0,0 9.9,7.8C9.9,8.6 10.34,9.29 11,9.65V15.13L9.5,13.61L9.6,12.9A2.1,2.1 0 0,0 7.5,10.8A2.1,2.1 0 0,0 5.4,12.9A2.1,2.1 0 0,0 7.5,15L8.21,14.88L11,17.67V21H4V13H2.25C1.83,13 1.42,13 1.42,12.79C1.43,12.57 1.85,12.15 2.28,11.72L11,3C11.33,2.67 11.67,2.33 12,2.33C12.33,2.33 12.67,2.67 13,3L17,7V6H19V9L21.78,11.78C22.18,12.18 22.59,12.59 22.6,12.8C22.6,13 22.2,13 21.8,13M7.5,12A0.9,0.9 0 0,1 8.4,12.9A0.9,0.9 0 0,1 7.5,13.8A0.9,0.9 0 0,1 6.6,12.9A0.9,0.9 0 0,1 7.5,12M16.5,12C17,12 17.4,12.4 17.4,12.9C17.4,13.4 17,13.8 16.5,13.8A0.9,0.9 0 0,1 15.6,12.9A0.9,0.9 0 0,1 16.5,12M12,6.9C12.5,6.9 12.9,7.3 12.9,7.8C12.9,8.3 12.5,8.7 12,8.7C11.5,8.7 11.1,8.3 11.1,7.8C11.1,7.3 11.5,6.9 12,6.9Z";var b2="M13,9H11V7H13M13,17H11V11H13M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z";var m1="M12,2A7,7 0 0,0 5,9C5,11.38 6.19,13.47 8,14.74V17A1,1 0 0,0 9,18H15A1,1 0 0,0 16,17V14.74C17.81,13.47 19,11.38 19,9A7,7 0 0,0 12,2M9,21A1,1 0 0,0 10,22H14A1,1 0 0,0 15,21V20H9V21Z";var w2="M12,17A2,2 0 0,0 14,15C14,13.89 13.1,13 12,13A2,2 0 0,0 10,15A2,2 0 0,0 12,17M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V10C4,8.89 4.9,8 6,8H7V6A5,5 0 0,1 12,1A5,5 0 0,1 17,6V8H18M12,3A3,3 0 0,0 9,6V8H15V6A3,3 0 0,0 12,3Z";var y2="M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z";var _2="M3,6H21V8H3V6M3,11H21V13H3V11M3,16H21V18H3V16Z";var B2="M19,13H5V11H19V13Z";var l1="M10,0.2C9,0.2 8.2,1 8.2,2C8.2,3 9,3.8 10,3.8C11,3.8 11.8,3 11.8,2C11.8,1 11,0.2 10,0.2M15.67,1A7.33,7.33 0 0,0 23,8.33V7A6,6 0 0,1 17,1H15.67M18.33,1C18.33,3.58 20.42,5.67 23,5.67V4.33C21.16,4.33 19.67,2.84 19.67,1H18.33M21,1A2,2 0 0,0 23,3V1H21M7.92,4.03C7.75,4.03 7.58,4.06 7.42,4.11L2,5.8V11H3.8V7.33L5.91,6.67L2,22H3.8L6.67,13.89L9,17V22H10.8V15.59L8.31,11.05L9.04,8.18L10.12,10H15V8.2H11.38L9.38,4.87C9.08,4.37 8.54,4.03 7.92,4.03Z";var P2="M14,3V5H17.59L7.76,14.83L9.17,16.24L19,6.41V10H21V3M19,19H5V5H12V3H5C3.89,3 3,3.9 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V12H19V19Z";var T2="M20.54,5.23C20.83,5.57 21,6 21,6.5V19A2,2 0 0,1 19,21H5A2,2 0 0,1 3,19V6.5C3,6 3.17,5.57 3.46,5.23L4.84,3.55C5.12,3.21 5.53,3 6,3H18C18.47,3 18.88,3.21 19.15,3.55L20.54,5.23M5.12,5H18.87L17.93,4H5.93L5.12,5M12,9.5L6.5,15H10V17H14V15H17.5L12,9.5Z";var F1="M8,5.14V19.14L19,12.14L8,5.14Z";var R2="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z";var F2="M16,7V3H14V7H10V3H8V7H8C7,7 6,8 6,9V14.5L9.5,18V21H14.5V18L18,14.5V9C18,8 17,7 16,7Z";var $2="M19.07,4.93L17.66,6.34C19.1,7.79 20,9.79 20,12A8,8 0 0,1 12,20A8,8 0 0,1 4,12C4,7.92 7.05,4.56 11,4.07V6.09C8.16,6.57 6,9.03 6,12A6,6 0 0,0 12,18A6,6 0 0,0 18,12C18,10.34 17.33,8.84 16.24,7.76L14.83,9.17C15.55,9.9 16,10.9 16,12A4,4 0 0,1 12,16A4,4 0 0,1 8,12C8,10.14 9.28,8.59 11,8.14V10.28C10.4,10.63 10,11.26 10,12A2,2 0 0,0 12,14A2,2 0 0,0 14,12C14,11.26 13.6,10.62 13,10.28V2H12A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12C22,9.24 20.88,6.74 19.07,4.93Z";var E2="M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,7A5,5 0 0,0 7,12A5,5 0 0,0 12,17A5,5 0 0,0 17,12A5,5 0 0,0 12,7Z";var D2="M2,11H9.17C9.58,9.83 10.69,9 12,9C13.31,9 14.42,9.83 14.83,11H22V13H14.83C14.42,14.17 13.31,15 12,15C10.69,15 9.58,14.17 9.17,13H2V11Z";var v1="M17.65,6.35C16.2,4.9 14.21,4 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20C15.73,20 18.84,17.45 19.73,14H17.65C16.83,16.33 14.61,18 12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6C13.66,6 15.14,6.69 16.22,7.78L13,11H20V4L17.65,6.35Z";var N2="M12,2C14.65,2 17.19,3.06 19.07,4.93L17.65,6.35C16.15,4.85 14.12,4 12,4C9.88,4 7.84,4.84 6.35,6.35L4.93,4.93C6.81,3.06 9.35,2 12,2M3.66,6.5L5.11,7.94C4.39,9.17 4,10.57 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12C20,10.57 19.61,9.17 18.88,7.94L20.34,6.5C21.42,8.12 22,10.04 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12C2,10.04 2.58,8.12 3.66,6.5M12,6A6,6 0 0,1 18,12C18,13.59 17.37,15.12 16.24,16.24L14.83,14.83C14.08,15.58 13.06,16 12,16C10.94,16 9.92,15.58 9.17,14.83L7.76,16.24C6.63,15.12 6,13.59 6,12A6,6 0 0,1 12,6M12,8A1,1 0 0,0 11,9A1,1 0 0,0 12,10A1,1 0 0,0 13,9A1,1 0 0,0 12,8Z";var V1="M5 9C3.9 9 3 9.9 3 11V15C3 16.11 3.9 17 5 17H11V19H10C9.45 19 9 19.45 9 20H2V22H9C9 22.55 9.45 23 10 23H14C14.55 23 15 22.55 15 22H22V20H15C15 19.45 14.55 19 14 19H13V17H19C20.11 17 21 16.11 21 15V11C21 9.9 20.11 9 19 9H5M6 12H8V14H6V12M9.5 12H11.5V14H9.5V12M13 12H15V14H13V12Z";var W2="M20.2,5.9L21,5.1C19.6,3.7 17.8,3 16,3C14.2,3 12.4,3.7 11,5.1L11.8,5.9C13,4.8 14.5,4.2 16,4.2C17.5,4.2 19,4.8 20.2,5.9M19.3,6.7C18.4,5.8 17.2,5.3 16,5.3C14.8,5.3 13.6,5.8 12.7,6.7L13.5,7.5C14.2,6.8 15.1,6.5 16,6.5C16.9,6.5 17.8,6.8 18.5,7.5L19.3,6.7M19,13H17V9H15V13H5A2,2 0 0,0 3,15V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V15A2,2 0 0,0 19,13M8,18H6V16H8V18M11.5,18H9.5V16H11.5V18M15,18H13V16H15V18Z";var I2="M11,13.5V21.5H3V13.5H11M12,2L17.5,11H6.5L12,2M17.5,13C20,13 22,15 22,17.5C22,20 20,22 17.5,22C15,22 13,20 13,17.5C13,15 15,13 17.5,13Z";var z2="M12,12A3,3 0 0,0 9,15A3,3 0 0,0 12,18A3,3 0 0,0 15,15A3,3 0 0,0 12,12M12,20A5,5 0 0,1 7,15A5,5 0 0,1 12,10A5,5 0 0,1 17,15A5,5 0 0,1 12,20M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8C10.89,8 10,7.1 10,6C10,4.89 10.89,4 12,4M17,2H7C5.89,2 5,2.89 5,4V20A2,2 0 0,0 7,22H17A2,2 0 0,0 19,20V4C19,2.89 18.1,2 17,2Z";var G2="M19,8C19.56,8 20,8.43 20,9A1,1 0 0,1 19,10C18.43,10 18,9.55 18,9C18,8.43 18.43,8 19,8M2,2V11C2,13.96 4.19,16.5 7.14,16.91C7.76,19.92 10.42,22 13.5,22A6.5,6.5 0 0,0 20,15.5V11.81C21.16,11.39 22,10.29 22,9A3,3 0 0,0 19,6A3,3 0 0,0 16,9C16,10.29 16.84,11.4 18,11.81V15.41C18,17.91 16,19.91 13.5,19.91C11.5,19.91 9.82,18.7 9.22,16.9C12,16.3 14,13.8 14,11V2H10V5H12V11A4,4 0 0,1 8,15A4,4 0 0,1 4,11V5H6V2H2Z";var U2="M18,18H6V6H18V18Z";var $1="M15 13V5A3 3 0 0 0 9 5V13A5 5 0 1 0 15 13M12 4A1 1 0 0 1 13 5V8H11V5A1 1 0 0 1 12 4Z";var Q2="M16.95,16.95L14.83,14.83C15.55,14.1 16,13.1 16,12C16,11.26 15.79,10.57 15.43,10L17.6,7.81C18.5,9 19,10.43 19,12C19,13.93 18.22,15.68 16.95,16.95M12,5C13.57,5 15,5.5 16.19,6.4L14,8.56C13.43,8.21 12.74,8 12,8A4,4 0 0,0 8,12C8,13.1 8.45,14.1 9.17,14.83L7.05,16.95C5.78,15.68 5,13.93 5,12A7,7 0 0,1 12,5M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12C22,6.47 17.5,2 12,2Z";var K2="M17,7H7A5,5 0 0,0 2,12A5,5 0 0,0 7,17H17A5,5 0 0,0 22,12A5,5 0 0,0 17,7M17,15A3,3 0 0,1 14,12A3,3 0 0,1 17,9A3,3 0 0,1 20,12A3,3 0 0,1 17,15Z";var q2="M4 22H2V2H4M22 2H20V22H22M17.24 5.34L13.24 9.34A3 3 0 0 0 9.24 13.34L5.24 17.34L6.66 18.76L10.66 14.76A3 3 0 0 0 14.66 10.76L18.66 6.76Z";var j2="M12,3.25C12,3.25 6,10 6,14C6,17.32 8.69,20 12,20A6,6 0 0,0 18,14C18,10 12,3.25 12,3.25M14.47,9.97L15.53,11.03L9.53,17.03L8.47,15.97M9.75,10A1.25,1.25 0 0,1 11,11.25A1.25,1.25 0 0,1 9.75,12.5A1.25,1.25 0 0,1 8.5,11.25A1.25,1.25 0 0,1 9.75,10M14.25,14.5A1.25,1.25 0 0,1 15.5,15.75A1.25,1.25 0 0,1 14.25,17A1.25,1.25 0 0,1 13,15.75A1.25,1.25 0 0,1 14.25,14.5Z";var X2="M12,21L15.6,16.2C14.6,15.45 13.35,15 12,15C10.65,15 9.4,15.45 8.4,16.2L12,21M12,3C7.95,3 4.21,4.34 1.2,6.6L3,9C5.5,7.12 8.62,6 12,6C15.38,6 18.5,7.12 21,9L22.8,6.6C19.79,4.34 16.05,3 12,3M12,9C9.3,9 6.81,9.89 4.8,11.4L6.6,13.8C8.1,12.67 9.97,12 12,12C14.03,12 15.9,12.67 17.4,13.8L19.2,11.4C17.19,9.89 14.7,9 12,9Z";var Y2="M21 20V2H3V20H1V23H23V20M19 4V11H17V4M5 4H7V11H5M5 20V13H7V20M9 20V4H15V20M17 20V13H19V20Z";var x1="M4.06,6.15C3.97,6.17 3.88,6.22 3.8,6.28C2.66,7.9 2,9.87 2,12A10,10 0 0,0 12,22C15,22 17.68,20.68 19.5,18.6L17,18.85C14.25,19.15 11.45,19.19 8.66,18.96C7.95,18.94 7.24,18.76 6.59,18.45C5.73,18.06 5.15,17.23 5.07,16.29C5.06,16.13 5.12,16 5.23,15.87L7.42,13.6L15.03,5.7V5.6H10.84C8.57,5.64 6.31,5.82 4.06,6.15M20.17,17.5C20.26,17.47 20.35,17.44 20.43,17.39C21.42,15.83 22,14 22,12A10,10 0 0,0 12,2C9.22,2 6.7,3.13 4.89,4.97H5.17C8.28,4.57 11.43,4.47 14.56,4.65C15.5,4.64 16.45,4.82 17.33,5.17C18.25,5.53 18.89,6.38 19,7.37C19,7.53 18.93,7.7 18.82,7.82L9.71,17.19L9,17.95V18.06H13.14C15.5,18 17.84,17.81 20.17,17.5Z";var s1={light:m1,switch:F2,cover:n2,climate:Q2,lock:w2,fan:S2,media_player:z2,vacuum:N2,valve:q2,siren:p2,button:n1,sensor:$1,"sensor.humidity":j2,"sensor.temperature":$1,"sensor.pm25":d1,"sensor.carbon_dioxide":d1,"sensor.aqi":d1,binary_sensor:m2,"binary_sensor.door":R1,"binary_sensor.window":Y2,"binary_sensor.opening":R1,"binary_sensor.motion":l1,"binary_sensor.occupancy":l1,"binary_sensor.presence":l1,"binary_sensor.battery":d2,otbr:V1};function L1(r){switch(r.role){case"hub":return k2;case"network":return r.protocol==="ip"?X2:o2;case"coordinator":return x1;case"border_router":return V1;default:break}if(r.icon_hint&&s1[r.icon_hint])return s1[r.icon_hint];if(r.icon_hint){let V=r.icon_hint.split(".")[0];if(s1[V])return s1[V]}switch(r.role){case"router":case"leader":return W2;case"reed":return i2;case"end_device":case"sleepy_end_device":return x2;default:return f2}}var R={hub:"var(--primary-color)",zigbee:"var(--nv-zigbee-color)",thread:"var(--nv-thread-color)",ip:"var(--nv-ip-color)"},_={good:"var(--nv-good-color)",fair:"var(--nv-fair-color)",poor:"var(--nv-poor-color)",unknown:"var(--nv-unknown-color)"};function M1(r,V){return r?r.length>V?`${r.slice(0,V-1)}\u2026`:r:""}var J2={network:0,coordinator:1,border_router:2,leader:3,router:4,reed:5,end_device:6,sleepy_end_device:7,unknown:8};function C5(r,V){return(J2[r.role]??9)-(J2[V.role]??9)||r.name.localeCompare(V.name,void 0,{numeric:!0})}function Z1(r,V){return[r[`${V}_source`],r[`${V}_target`]].filter(C=>typeof C=="number")}function u1(r){if(!r)return null;if(r.kind==="inferred")return"?";let V=r.metrics??{};switch(r.scale){case"zigbee_lqi":{let C=Z1(V,"lqi");return C.length?C.length===2&&C[0]!==C[1]?`LQI ${C[0]}/${C[1]}`:`LQI ${C[0]}`:null}case"thread_lq":{let C=Z1(V,"lq");if(C.length)return C.length===2&&C[0]!==C[1]?`LQ ${C[0]}/${C[1]}`:`LQ ${C[0]}`;let H=Z1(V,"rssi_avg");return H.length?`${H[0]} dBm`:null}case"rssi":{let C=Z1(V,"rssi");return C.length?`${C[0]} dBm`:null}default:return null}}function r1(r,V){let C=[`${V(r.source)} \u21C4 ${V(r.target)}`],H=r.metrics??{};for(let[L,e]of Object.entries(H)){if(e==null)continue;let M=L.endsWith("_source")?V(r.source):L.endsWith("_target")?V(r.target):"",t=L.replace(/_(source|target)$/,"");C.push(`${t}${M?` (${M})`:""}: ${e}`)}return r.quality!=null&&C.push(`quality: ${r.quality}%`),C.join(`
`)}function H5(r){if(r==null||Number.isNaN(r))return"";let V=Math.floor(r/86400),C=Math.floor(r%86400/3600),H=Math.floor(r%3600/60);return V?`${V}d ${C}h`:C?`${C}h ${H}m`:`${H}m ${Math.floor(r%60)}s`}function c1(r,V){if(r==null||r==="")return"";let C=typeof r=="number"?new Date(r*1e3):new Date(r);return Number.isNaN(C.getTime())?String(r):C.toLocaleString(V)}function V5(r,V){if(!r)return"";let H=(new Date(r).getTime()-Date.now())/1e3;if(Number.isNaN(H))return r;let L=new Intl.RelativeTimeFormat(V,{numeric:"auto"}),e=Math.abs(H);return e<60?L.format(Math.round(H),"second"):e<3600?L.format(Math.round(H/60),"minute"):e<86400?L.format(Math.round(H/3600),"hour"):L.format(Math.round(H/86400),"day")}function b(r,V,C){r.dispatchEvent(new CustomEvent(V,{detail:C,bubbles:!0,composed:!0}))}var T5=["controls","sensors","config","diagnostic"],R5=new Set(["sensor","binary_sensor","event","image","camera"]),F5={light:m1,switch:K2,button:n1,sensor:u2,binary_sensor:E2,number:D2,select:O2,update:T2};function $5(r){return F5[r.split(".")[0]]??I2}var E5=r=>new Promise(V=>setTimeout(V,r));function D1(r){let V=r.attrs??{},C=[...V.border_router?.addresses??[],...V.ip_addresses??[],...V.matter?.ip_addresses??[]];return[...new Set(C.filter(H=>typeof H=="string"))]}function E1(r){return r.virtual?!1:r.id.startsWith("zigbee:")||r.id.startsWith("matter:")?!r.attrs?.unknown_to_zha:D1(r).length>0}var S=class extends k{constructor(){super(...arguments);this.language="en";this.tab="overview";this._raw=null;this._rawError=null;this._matterDiag=null;this._busy=null;this._message=null;this._copied=!1;this._pingResults=[];this._pingRunning=!1;this._pingCount=10;this._pingInterval=1;this._pingMethod="icmp";this._pingAddress="";this._pingRun=0}willUpdate(C){let H=C.get("node");C.has("node")&&H?.id!==this.node?.id&&(this._pingRun++,this._pingRunning=!1,this._pingResults=[],this._raw=null,this._rawError=null,this._matterDiag=null,this._message=null,this._pingAddress=D1(this.node)[0]??"",this.tab==="ping"&&!E1(this.node)&&(this.tab="overview")),(C.has("tab")||C.has("node"))&&this.tab==="raw"&&this._raw===null&&this._loadRaw()}disconnectedCallback(){super.disconnectedCallback(),this._pingRun++}get _nodes(){return new Map(this.topology.nodes.map(C=>[C.id,C]))}_links(){return this.topology.links.filter(C=>C.source===this.node.id||C.target===this.node.id).sort((C,H)=>Number(H.tree)-Number(C.tree)||(H.quality??-1)-(C.quality??-1))}async _loadRaw(){if(this.node.virtual){this._raw={};return}this._raw=void 0;try{let C=await this.hass.callWS({type:"net_visualizer/node_details",node_id:this.node.id});this._raw=C.raw??{}}catch(C){this._rawError=C?.message??String(C),this._raw={}}}_openDevice(){history.pushState(null,"",`/config/devices/device/${this.node.device_id}`),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))}async _matterCall(C){this._busy=C,this._message=null;try{C==="interview"?(await this.hass.callWS({type:"matter/interview_node",device_id:this.node.device_id}),this._message=this.localize("interview_done"),b(this,"refresh-requested")):this._matterDiag=await this.hass.callWS({type:"matter/node_diagnostics",device_id:this.node.device_id})}catch(H){this._message=H?.message??String(H)}finally{this._busy=null}}async _copy(C){await navigator.clipboard?.writeText(JSON.stringify(C,null,2)),this._copied=!0,setTimeout(()=>this._copied=!1,1500)}async _startPing(){let C=++this._pingRun;this._pingRunning=!0;let H=this.node.id;for(let L=0;L<this._pingCount&&this._pingRun===C;L++){let e;try{e=await this.hass.callWS({type:"net_visualizer/ping",node_id:H,...H.startsWith("matter:")?{method:this._pingMethod}:{},...this._pingAddress&&!H.startsWith("matter:")&&!H.startsWith("zigbee:")?{address:this._pingAddress}:{}})}catch(M){e={success:!1,rtt_ms:0,method:"error",error:M?.message??String(M),details:null}}if(this._pingRun!==C)return;this._pingResults=[...this._pingResults,{...e,at:Date.now()}],L<this._pingCount-1&&await E5(this._pingInterval*1e3)}this._pingRun===C&&(this._pingRunning=!1)}_stopPing(){this._pingRun++,this._pingRunning=!1}render(){if(!this.node)return a;let C=this.localize,H=this.node,L=["overview","links"];E1(H)&&L.push("ping"),H.device_id&&L.push("entities"),L.push("raw");let e=H.available===!0?"online":H.available===!1?"offline":"unknown";return d`
      <header>
        <div class="avatar" style="border-color:${R[H.protocol]}">
          <svg viewBox="0 0 24 24"><path d=${L1(H)}></path></svg>
        </div>
        <div class="title">
          <h2>${H.name}</h2>
          <div class="subtitle">${[H.manufacturer,H.model].filter(Boolean).join(" \xB7 ")||C(`role_${H.role}`)}</div>
          <div class="chips">
            ${H.virtual?a:d`<span class="chip" style="--chip:${_[e==="online"?"good":e==="offline"?"poor":"unknown"]}">${C(`status_${e}`)}</span>`}
            <span class="chip">${C(`role_${H.role}`)}</span>
            ${H.technologies.map(M=>d`<span class="chip tech">${this._techLabel(M)}</span>`)}
          </div>
        </div>
        <button class="icon" title=${C("close")} aria-label=${C("close")} @click=${()=>b(this,"close-details")}>
          <svg viewBox="0 0 24 24"><path d=${p1}></path></svg>
        </button>
      </header>
      <nav role="tablist">
        ${L.map(M=>d`<button role="tab" aria-selected=${this.tab===M} class=${this.tab===M?"active":""}
            @click=${()=>this.tab=M}>${C(`tab_${M}`)}</button>`)}
      </nav>
      <div class="body">
        ${this.tab==="overview"?this._renderOverview():a}
        ${this.tab==="links"?this._renderLinks():a}
        ${this.tab==="ping"?this._renderPing():a}
        ${this.tab==="entities"?this._renderEntities():a}
        ${this.tab==="raw"?this._renderRaw():a}
      </div>
    `}_techLabel(C){let H=C==="matter"?"tech_matter":`protocol_${C}`,L=this.localize(H);return L===H?C:L}_value(C){return C===!0?this.localize("yes"):C===!1?this.localize("no"):Array.isArray(C)?d`${C.map(H=>d`<div class="mono">${H}</div>`)}`:C}_table(C,H){let L=H.filter(([,e])=>e!=null&&e!==""&&!(Array.isArray(e)&&!e.length));return L.length?d`<h3>${C}</h3>
      <dl>${L.map(([e,M])=>d`<dt>${e}</dt><dd>${this._value(M)}</dd>`)}</dl>`:a}_nodeButton(C){if(!C)return null;let H=this._nodes.get(C);return d`<button class="link" @click=${()=>b(this,"select-node",{id:C})}>${H?.name??C}</button>`}_qualityChip(C){if(!C)return null;let H=u1(C)??this.localize(`link_kind_${C.kind}`);return d`<span class="chip" style="--chip:${_[C.level]}">${H}${C.quality!=null?` \xB7 ${C.quality}%`:""}</span>`}_renderOverview(){let C=this.localize,H=this.node,L=H.attrs??{},e=this._nodes,M=this.topology.networks.find(v=>v.id===H.network),t=this._links().find(v=>v.source===H.parent&&v.target===H.id||v.target===H.parent&&v.source===H.id),i=this.topology.nodes.filter(v=>v.parent===H.id).length,m=this._links().filter(v=>v.kind==="mesh"||v.kind==="child").length,p=L.matter??{},A=L.thread??{},o=L.border_router??{},l=L.wifi??{};return d`
      <div class="actions">
        ${H.device_id?d`<button class="action" @click=${this._openDevice}>
              <svg viewBox="0 0 24 24"><path d=${P2}></path></svg>${C("open_device")}</button>`:a}
        ${E1(H)?d`<button class="action" @click=${()=>this.tab="ping"}>
              <svg viewBox="0 0 24 24"><path d=${F1}></path></svg>${C("tab_ping")}</button>`:a}
        ${H.id.startsWith("matter:")&&H.device_id?d`<button class="action" ?disabled=${!!this._busy} @click=${()=>this._matterCall("interview")}>
                <svg viewBox="0 0 24 24"><path d=${v1}></path></svg>${C("interview")}</button>
              <button class="action" ?disabled=${!!this._busy} @click=${()=>this._matterCall("diagnostics")}>
                <svg viewBox="0 0 24 24"><path d=${G2}></path></svg>${C("matter_diagnostics")}</button>`:a}
      </div>
      ${this._busy?d`<div class="progress"></div>`:a}
      ${this._message?d`<div class="message">${this._message}</div>`:a}
      ${this._matterDiag?d`<h3>${C("matter_diagnostics")}</h3><pre>${JSON.stringify(this._matterDiag,null,2)}</pre>`:a}

      ${this._table(C("section_general"),[[C("field_role"),C(`role_${H.role}`)],[C("field_network"),M?.name],[C("field_area"),H.area_name],[C("field_manufacturer"),H.manufacturer],[C("field_model"),H.model],[C("field_firmware"),H.sw_version],[C("field_last_seen"),H.last_seen?`${V5(H.last_seen,this.language)} (${c1(H.last_seen,this.language)})`:null]])}
      ${H.role==="hub"?a:this._table(C("section_connection"),[[C("field_parent"),this._nodeButton(H.parent&&e.get(H.parent)?H.parent:null)],[C("field_link"),this._qualityChip(t)],[C("field_lqi"),H.lqi],[C("field_rssi"),H.rssi!=null?`${H.rssi} dBm`:null],[C("field_children"),i||null],[C("field_neighbors"),m||null],[C("field_hops"),H.virtual?null:H.depth]])}
      ${H.protocol==="zigbee"?this._table(C("section_zigbee"),[[C("field_ieee"),L.ieee],[C("field_nwk"),L.nwk],[C("field_device_type"),L.device_type],[C("field_power_source"),L.power_source],[C("field_rx_on"),L.rx_on_when_idle],[C("field_quirk"),L.quirk_applied?L.quirk_class:null]]):a}
      ${H.role==="network"?this._table(C("section_network"),[[C("field_channel"),L.channel],[C("field_pan_id"),L.pan_id],[C("field_ext_pan_id"),L.extended_pan_id],[C("field_preferred"),H.protocol==="thread"?L.preferred:null],[C("field_dataset"),H.protocol==="thread"?L.dataset_known:null],[C("field_border_routers"),L.border_routers],[C("field_partitions"),L.partition_ids]]):a}
      ${H.protocol==="thread"&&H.role!=="network"?this._table(C("section_thread"),[[C("field_ext_address"),L.ext_address],[C("field_rloc16"),A.rloc16_hex??L.rloc16],[C("field_role"),A.role?C(`role_${A.role}`):null],[C("field_channel"),A.channel],[C("field_pan_id"),A.pan_id],[C("field_ext_pan_id"),A.ext_pan_id],[C("field_partition"),A.partition_id],[C("field_hostname"),L.hostname],[C("field_ip"),L.ip_addresses]]):a}
      ${L.border_router?this._table(C("section_border_router"),[[C("field_vendor"),o.vendor_name],[C("field_model"),o.model_name],[C("field_network"),o.network_name],[C("field_ext_pan_id"),o.extended_pan_id],[C("field_thread_version"),o.thread_version],[C("field_preferred"),L.preferred],[C("field_ip"),o.addresses]]):a}
      ${L.matter?this._table(C("section_matter"),[[C("field_node_id"),p.node_id],[C("field_vendor_product"),p.vendor_id!=null?`${p.vendor_id} / ${p.product_id}`:null],[C("field_serial"),p.serial_number],[C("field_firmware"),p.software_version],[C("field_reboots"),p.reboot_count],[C("field_uptime"),p.uptime!=null?H5(p.uptime):null],[C("field_boot_reason"),p.boot_reason],[C("field_commissioned"),c1(p.date_commissioned,this.language)],[C("field_last_interview"),c1(p.last_interview,this.language)],[C("field_ip"),p.ip_addresses]]):a}
      ${L.wifi?this._table(C("section_wifi"),[[C("field_rssi"),l.rssi!=null?`${l.rssi} dBm`:null],[C("field_channel"),l.channel],[C("field_bssid"),l.bssid]]):a}
    `}_renderLinks(){let C=this.localize,H=this._links();return H.length?d`<table>
      <thead><tr><th>${C("link_neighbor")}</th><th>${C("link_quality")}</th></tr></thead>
      <tbody>
        ${H.map(L=>{let e=L.source===this.node.id?L.target:L.source;return d`<tr>
            <td>
              ${this._nodeButton(e)}
              <div class="secondary">
                ${C(`link_kind_${L.kind}`)}${L.tree?` \xB7 ${C("link_in_tree")}`:""}
              </div>
            </td>
            <td>${this._qualityChip(L)}</td>
          </tr>`})}
      </tbody>
    </table>`:d`<p class="empty">${C("links_none")}</p>`}_renderPing(){let C=this.localize,H=this.node,L=this._pingResults,e=L.filter(o=>o.success),M=e.map(o=>o.rtt_ms),t=o=>o==null?"\u2013":`${Math.round(o)} ms`,i=H.id.startsWith("matter:"),m=H.id.startsWith("zigbee:"),p=D1(H),A=C(m?"ping_hint_zigbee":i?"ping_hint_matter":"ping_hint_icmp");return d`
      <p class="hint">${A}</p>
      ${H.role==="sleepy_end_device"?d`<p class="hint warn">${C("ping_hint_sleepy")}</p>`:a}
      <div class="ping-form">
        <label>${C("ping_count")}
          <select .value=${String(this._pingCount)} ?disabled=${this._pingRunning}
            @change=${o=>this._pingCount=Number(o.target.value)}>
            ${[1,5,10,25,100].map(o=>d`<option value=${o} ?selected=${o===this._pingCount}>${o}</option>`)}
          </select>
        </label>
        <label>${C("ping_interval")}
          <select ?disabled=${this._pingRunning}
            @change=${o=>this._pingInterval=Number(o.target.value)}>
            ${[.5,1,2,5,10].map(o=>d`<option value=${o} ?selected=${o===this._pingInterval}>${o} s</option>`)}
          </select>
        </label>
        ${i?d`<label>${C("ping_method")}
              <select ?disabled=${this._pingRunning}
                @change=${o=>this._pingMethod=o.target.value}>
                <option value="icmp" ?selected=${this._pingMethod==="icmp"}>${C("ping_method_icmp")}</option>
                <option value="read" ?selected=${this._pingMethod==="read"}>${C("ping_method_read")}</option>
              </select>
            </label>`:a}
        ${!i&&!m?d`<label>${C("ping_address")}
              <select ?disabled=${this._pingRunning}
                @change=${o=>this._pingAddress=o.target.value}>
                ${p.map(o=>d`<option value=${o} ?selected=${o===this._pingAddress}>${o}</option>`)}
              </select>
            </label>`:a}
      </div>
      <div class="actions">
        ${this._pingRunning?d`<button class="action primary" @click=${this._stopPing}>
              <svg viewBox="0 0 24 24"><path d=${U2}></path></svg>${C("ping_stop")}</button>`:d`<button class="action primary" @click=${this._startPing}>
              <svg viewBox="0 0 24 24"><path d=${F1}></path></svg>${C("ping_start")}</button>`}
        <button class="action" ?disabled=${!L.length||this._pingRunning} @click=${()=>this._pingResults=[]}>
          ${C("ping_clear")}</button>
      </div>
      ${this._pingRunning?d`<div class="progress"></div>`:a}

      <div class="stats">
        ${this._stat(C("ping_sent"),String(L.length))}
        ${this._stat(C("ping_received"),String(e.length))}
        ${this._stat(C("ping_loss"),L.length?`${Math.round((1-e.length/L.length)*100)} %`:"\u2013")}
        ${this._stat(C("ping_min"),t(M.length?Math.min(...M):void 0))}
        ${this._stat(C("ping_avg"),t(M.length?M.reduce((o,l)=>o+l,0)/M.length:void 0))}
        ${this._stat(C("ping_max"),t(M.length?Math.max(...M):void 0))}
      </div>
      ${L.length?this._renderPingChart(L):a}
      <ol class="ping-log">
        ${[...L].reverse().map(o=>d`<li class=${o.success?"ok":"fail"}>
            <span class="dot"></span>
            <span class="time">${new Date(o.at??0).toLocaleTimeString(this.language)}</span>
            <span class="result">${o.success?`${C("ping_ok")} \xB7 ${Math.round(o.rtt_ms)} ms`:`${C("ping_fail")}${o.error?` \xB7 ${o.error}`:""}`}</span>
            <span class="method">${o.method}</span>
          </li>`)}
      </ol>
    `}_stat(C,H){return d`<div class="stat"><div class="stat-value">${H}</div><div class="stat-label">${C}</div></div>`}_renderPingChart(C){let H=C.slice(-60),L=Math.max(50,...H.filter(i=>i.success).map(i=>i.rtt_ms)),e=340,M=72,t=e/Math.max(H.length,20);return d`<svg class="chart" viewBox="0 0 ${e} ${M}" preserveAspectRatio="none" role="img"
      aria-label="RTT">
      ${H.map((i,m)=>{let p=m*t+1;if(!i.success)return h`<rect x=${p} y="0" width=${Math.max(t-2,1)} height=${M} fill="var(--nv-poor-color)" opacity="0.35"></rect>`;let A=Math.max(2,i.rtt_ms/L*(M-4));return h`<rect x=${p} y=${M-A} width=${Math.max(t-2,1)} height=${A} rx="1.5" fill="var(--primary-color)"></rect>`})}
    </svg>
    <div class="chart-axis"><span>0 ms</span><span>${Math.round(L)} ms</span></div>`}_entityName(C,H){let e=this.hass.states[C]?.attributes?.friendly_name,M=this.node.name;return H.name?H.name:e&&M&&e.startsWith(`${M} `)?e.slice(M.length+1):e??C}_renderEntities(){let C=this.localize,H=Object.values(this.hass.entities??{}).filter(M=>M.device_id===this.node.device_id);if(!H.length)return d`<p class="empty">${C("entities_none")}</p>`;let L=M=>M.entity_category==="config"?"config":M.entity_category==="diagnostic"?"diagnostic":R5.has(M.entity_id.split(".")[0])?"sensors":"controls",e=!!customElements.get("ha-state-icon");return T5.map(M=>{let t=H.filter(i=>L(i)===M).map(i=>({entry:i,name:this._entityName(i.entity_id,i)})).sort((i,m)=>+!!i.entry.name-+!!m.entry.name||i.name.localeCompare(m.name,void 0,{numeric:!0}));return t.length?d`<h3>${C(`entities_${M}`)}</h3>
        <ul class="entities">
          ${t.map(({entry:i,name:m})=>{let p=this.hass.states[i.entity_id],A=p?this.hass.formatEntityState?this.hass.formatEntityState(p):p.state:"\u2014",o=!p||p.state==="unavailable";return d`<li>
              <button
                class="entity ${i.hidden?"hidden":""}"
                title=${i.entity_id}
                @click=${()=>b(this,"hass-more-info",{entityId:i.entity_id})}
              >
                <span class="entity-icon ${o?"unavailable":""}">
                  ${e&&p?d`<ha-state-icon .hass=${this.hass} .stateObj=${p}></ha-state-icon>`:d`<svg viewBox="0 0 24 24"><path d=${$5(i.entity_id)}></path></svg>`}
                </span>
                <span class="entity-text">
                  <span class="entity-name">${m}</span>
                  <span class="entity-id">${i.entity_id}</span>
                </span>
                <span class="entity-state ${o?"unavailable":""}">${A}</span>
              </button>
            </li>`})}
        </ul>`:a})}_renderRaw(){let C=this.localize;if(this._raw===void 0)return d`<p class="empty">${C("raw_loading")}</p>`;let H={node:this.node,source:this._raw};return d`
      <div class="actions">
        <button class="action" @click=${()=>this._copy(H)}>
          <svg viewBox="0 0 24 24"><path d=${s2}></path></svg>${this._copied?C("copied"):C("copy")}
        </button>
      </div>
      ${this._rawError?d`<div class="message">${this._rawError}</div>`:a}
      <pre>${JSON.stringify(H,null,2)}</pre>
    `}};S.styles=P`
    :host {
      display: flex;
      flex-direction: column;
      height: 100%;
      font-family: var(--ha-font-family-body, Roboto, sans-serif);
      color: var(--primary-text-color);
      background: var(--card-background-color, #fff);
    }
    svg {
      width: 20px;
      height: 20px;
      fill: currentColor;
      flex: none;
    }
    header {
      display: flex;
      gap: 12px;
      padding: 16px 8px 8px 16px;
      align-items: flex-start;
    }
    .avatar {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      border: 2.5px solid;
      display: flex;
      align-items: center;
      justify-content: center;
      flex: none;
      box-sizing: border-box;
    }
    .avatar svg {
      width: 24px;
      height: 24px;
    }
    .title {
      flex: 1;
      min-width: 0;
    }
    h2 {
      margin: 0;
      font-size: 18px;
      font-weight: 500;
      line-height: 24px;
      overflow-wrap: anywhere;
    }
    .subtitle {
      color: var(--secondary-text-color);
      font-size: 13px;
      margin-top: 2px;
    }
    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 8px;
    }
    .chip {
      --chip: var(--secondary-text-color);
      display: inline-flex;
      align-items: center;
      border-radius: 10px;
      padding: 1px 8px;
      font-size: 12px;
      line-height: 18px;
      color: var(--chip);
      border: 1px solid var(--chip);
      white-space: nowrap;
    }
    .chip.tech {
      --chip: var(--primary-color);
    }
    button.icon {
      border: none;
      background: none;
      color: var(--secondary-text-color);
      width: 40px;
      height: 40px;
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      flex: none;
    }
    button.icon:hover {
      background: var(--secondary-background-color);
    }
    nav {
      display: flex;
      border-bottom: 1px solid var(--divider-color);
      padding: 0 8px;
      overflow-x: auto;
    }
    nav button {
      border: none;
      background: none;
      font: inherit;
      font-size: 14px;
      padding: 12px 10px;
      color: var(--secondary-text-color);
      border-bottom: 2px solid transparent;
      cursor: pointer;
      white-space: nowrap;
    }
    nav button.active {
      color: var(--primary-color);
      border-bottom-color: var(--primary-color);
      font-weight: 500;
    }
    .body {
      flex: 1;
      overflow: auto;
      padding: 8px 16px 24px;
    }
    h3 {
      font-size: 13px;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--secondary-text-color);
      margin: 20px 0 6px;
    }
    dl {
      display: grid;
      grid-template-columns: minmax(110px, 40%) 1fr;
      gap: 6px 12px;
      margin: 0;
      font-size: 14px;
    }
    dt {
      color: var(--secondary-text-color);
    }
    dd {
      margin: 0;
      overflow-wrap: anywhere;
    }
    .mono {
      font-family: var(--ha-font-family-code, ui-monospace, monospace);
      font-size: 12px;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin: 8px 0;
    }
    .action {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      border: 1px solid var(--divider-color);
      background: none;
      color: var(--primary-color);
      border-radius: 18px;
      padding: 6px 14px 6px 10px;
      font: inherit;
      font-size: 14px;
      cursor: pointer;
    }
    .action svg {
      width: 18px;
      height: 18px;
    }
    .action.primary {
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
      border-color: var(--primary-color);
    }
    .action:disabled {
      opacity: 0.5;
      cursor: default;
    }
    button.link {
      border: none;
      background: none;
      padding: 0;
      font: inherit;
      color: var(--primary-color);
      cursor: pointer;
      text-align: left;
    }
    .message {
      font-size: 13px;
      padding: 8px 12px;
      border-radius: 8px;
      background: var(--secondary-background-color);
      margin: 8px 0;
    }
    .progress {
      height: 3px;
      background: linear-gradient(90deg, transparent, var(--primary-color), transparent);
      background-size: 200% 100%;
      animation: slide 1.2s linear infinite;
      border-radius: 2px;
    }
    @keyframes slide {
      from {
        background-position: 200% 0;
      }
      to {
        background-position: -200% 0;
      }
    }
    pre {
      font-family: var(--ha-font-family-code, ui-monospace, monospace);
      font-size: 12px;
      background: var(--secondary-background-color);
      padding: 12px;
      border-radius: 8px;
      overflow: auto;
      max-height: 60vh;
      white-space: pre;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 14px;
    }
    th {
      text-align: left;
      font-weight: 500;
      color: var(--secondary-text-color);
      font-size: 12px;
      padding: 8px 4px;
      border-bottom: 1px solid var(--divider-color);
    }
    td {
      padding: 8px 4px;
      border-bottom: 1px solid var(--divider-color);
      vertical-align: top;
    }
    .secondary {
      display: block;
      color: var(--secondary-text-color);
      font-size: 12px;
    }
    .empty,
    .hint {
      color: var(--secondary-text-color);
      font-size: 13px;
    }
    .hint.warn {
      color: var(--warning-color, #ffa600);
    }
    .ping-form {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin: 8px 0;
    }
    .ping-form label {
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-size: 12px;
      color: var(--secondary-text-color);
    }
    select {
      font: inherit;
      font-size: 14px;
      color: var(--primary-text-color);
      background: var(--card-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 8px;
      padding: 6px 8px;
      max-width: 220px;
    }
    .stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      margin: 12px 0;
    }
    .stat {
      background: var(--secondary-background-color);
      border-radius: 10px;
      padding: 8px 10px;
    }
    .stat-value {
      font-size: 18px;
      font-weight: 500;
    }
    .stat-label {
      font-size: 12px;
      color: var(--secondary-text-color);
    }
    .chart {
      width: 100%;
      height: 72px;
      display: block;
    }
    .chart-axis {
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      color: var(--secondary-text-color);
      margin-top: 2px;
    }
    .ping-log {
      list-style: none;
      padding: 0;
      margin: 12px 0 0;
      font-size: 13px;
    }
    .ping-log li {
      display: flex;
      gap: 8px;
      align-items: center;
      padding: 4px 0;
      border-bottom: 1px solid var(--divider-color);
    }
    .ping-log .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex: none;
    }
    .ping-log .ok .dot {
      background: var(--nv-good-color);
    }
    .ping-log .fail .dot {
      background: var(--nv-poor-color);
    }
    .ping-log .time,
    .ping-log .method {
      color: var(--secondary-text-color);
      font-size: 12px;
    }
    .ping-log .result {
      flex: 1;
      overflow-wrap: anywhere;
    }
    .entities {
      list-style: none;
      padding: 0;
      margin: 0 0 8px;
    }
    .entity {
      display: flex;
      width: 100%;
      align-items: center;
      gap: 16px;
      border: none;
      background: none;
      font: inherit;
      color: inherit;
      text-align: left;
      padding: 8px 8px;
      border-radius: 10px;
      cursor: pointer;
      min-height: 52px;
    }
    .entity:hover {
      background: var(--secondary-background-color);
    }
    .entity.hidden {
      opacity: 0.55;
    }
    .entity-icon {
      width: 40px;
      height: 40px;
      flex: none;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--state-icon-color, var(--secondary-text-color));
    }
    .entity-icon.unavailable {
      color: var(--disabled-text-color);
    }
    .entity-icon svg {
      width: 24px;
      height: 24px;
    }
    .entity-text {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
    }
    .entity-name {
      font-size: 14px;
      line-height: 20px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .entity-id {
      font-size: 12px;
      line-height: 16px;
      color: var(--secondary-text-color);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .entity-state {
      flex: none;
      max-width: 40%;
      font-size: 14px;
      color: var(--primary-text-color);
      text-align: right;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .entity-state.unavailable {
      color: var(--disabled-text-color);
    }
    button:focus-visible,
    select:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }
  `,n([s({attribute:!1})],S.prototype,"hass",2),n([s({attribute:!1})],S.prototype,"node",2),n([s({attribute:!1})],S.prototype,"topology",2),n([s({attribute:!1})],S.prototype,"localize",2),n([s()],S.prototype,"language",2),n([s()],S.prototype,"tab",2),n([x()],S.prototype,"_raw",2),n([x()],S.prototype,"_rawError",2),n([x()],S.prototype,"_matterDiag",2),n([x()],S.prototype,"_busy",2),n([x()],S.prototype,"_message",2),n([x()],S.prototype,"_copied",2),n([x()],S.prototype,"_pingResults",2),n([x()],S.prototype,"_pingRunning",2),n([x()],S.prototype,"_pingCount",2),n([x()],S.prototype,"_pingInterval",2),n([x()],S.prototype,"_pingMethod",2),n([x()],S.prototype,"_pingAddress",2),S=n([E("nv-details")],S);function L5(r,V,C){let H=new Map,L=(m,p)=>m.leaf&&p.leaf?C.gapX:C.gapX*2,e=(m,p)=>{let o=(p>64?[]:V.get(m)??[]).map(Z=>{let c=e(Z,p+1);return{id:Z,w:c.w,h:c.h,leaf:(V.get(Z)??[]).length===0}});o.sort((Z,c)=>Number(Z.leaf)-Number(c.leaf));let l=Math.max(C.maxRowWidth,...o.map(Z=>Z.w)),v=[];for(let Z of o){let c=v[v.length-1],f=c?.items[c.items.length-1],F=f?L(f,Z)+Z.w:Z.w;c&&c.width+F<=l?(c.items.push(Z),c.width+=F,c.height=Math.max(c.height,Z.h)):v.push({items:[Z],width:Z.w,height:Z.h})}let O=Math.max(0,...v.map(Z=>Z.width)),y=v.reduce((Z,c)=>Z+c.height,0)+Math.max(0,v.length-1)*C.rowGap,w={w:Math.max(C.nodeW,O),h:C.nodeH+(v.length?C.gapY+y:0),blockW:O,rows:v};return H.set(m,w),w},M=new Map,t=(m,p,A,o,l,v)=>{let O=H.get(m),y=p+O.w/2;M.set(m,{id:m,x:y-C.nodeW/2,y:A,cx:y,row:l,gridLeft:v,parent:o});let w=p+(O.w-O.blockW)/2,Z=A+C.nodeH+C.gapY;O.rows.forEach((c,f)=>{let F=w+(O.blockW-c.width)/2;c.items.forEach((Q,z1)=>{z1>0&&(F+=L(c.items[z1-1],Q)),t(Q.id,F,Z,m,f,w),F+=Q.w}),Z+=c.height+C.rowGap})},i=e(r,0);return t(r,0,0,null,0,0),{nodes:M,width:i.w,height:i.h}}function M5(r,V,C){let H=r.y+C.nodeH,L=H+C.gapY/2,e=V.y;if(V.row===0)return{trunk:`M${r.cx},${H}V${L}H${V.cx}`,drop:`M${V.cx},${L}V${e}`,dropTop:L};let M=e-C.rowGap/2,t=V.gridLeft-C.gapX/2;return{trunk:`M${r.cx},${H}V${L}H${t}V${M}H${V.cx}`,drop:`M${V.cx},${M}V${e}`,dropTop:M}}function r5(r,V,C){let H=r.cx,L=r.y+C.nodeH,e=V.cx,M=V.y,t=(L+M)/2;return`M${H},${L}C${H},${t} ${e},${t} ${e},${M}`}var D5={nodeW:112,nodeH:80,gapX:14,gapY:64,rowGap:52,maxRowWidth:1/0},e5={nodeW:236,nodeH:64,gapX:24,gapY:84,rowGap:56,maxRowWidth:1/0},N1=.1,t5=.85,i5=3,g=class extends k{constructor(){super(...arguments);this.visible=new Set;this.context=new Set;this.spotlight=null;this.view="topology";this.selected=null;this.fitToken=0;this.topInset=0;this._tx=0;this._ty=0;this._k=1;this._layoutKey="";this._nodes=new Map;this._pointers=new Map;this._moved=!1;this._downNode=null;this._needsFit=!0;this._interacted=!1}get _opts(){return this.view==="infrastructure"?e5:D5}connectedCallback(){super.connectedCallback(),this._resizeObserver=new ResizeObserver(()=>{this._needsFit&&this.resetView()}),this.updateComplete.then(()=>this._resizeObserver?.observe(this._canvas))}disconnectedCallback(){super.disconnectedCallback(),this._resizeObserver?.disconnect()}willUpdate(C){(C.has("topology")||C.has("visible")||C.has("view"))&&this._computeLayout(),C.has("topInset")&&!this._interacted&&(this._needsFit=!0),(C.has("fitToken")||C.has("view"))&&(this._needsFit=!0,this._interacted=!1)}updated(){this._needsFit&&this._layout&&this._canvas?.clientWidth&&this.resetView()}resetView(){if(!this._layout||!this._canvas?.clientWidth||(this.fit(),this._k>=t5))return;let C=this._layout.nodes.get("hub");C&&(this._k=t5,this._tx=this._canvas.clientWidth/2-C.cx*this._k,this._ty=40+this.topInset)}_computeLayout(){if(!this.topology)return;this._nodes=new Map(this.topology.nodes.map(M=>[M.id,M]));let C=`${this.view}|${[...this.visible].sort().join(",")}|${this.topology.nodes.filter(M=>this.visible.has(M.id)).map(M=>`${M.id}>${M.parent}`).join(",")}`;if(C===this._layoutKey)return;let H=!this._layoutKey;this._layoutKey=C;let L=new Map,e=this.topology.nodes.filter(M=>this.visible.has(M.id)&&M.parent&&this.visible.has(M.parent)).sort(C5);for(let M of e){let t=L.get(M.parent)??[];t.push(M.id),L.set(M.parent,t)}this._layout=L5("hub",L,this._opts),H&&(this._needsFit=!0)}fit(){if(!this._layout||!this._canvas)return;let C=this._canvas.clientWidth,H=this._canvas.clientHeight;if(!C||!H)return;let L=40,e=L+this.topInset,M=Math.min((C-L*2)/Math.max(this._layout.width,1),(H-e-L)/Math.max(this._layout.height,1),1.2);this._k=Math.max(N1,M),this._tx=(C-this._layout.width*this._k)/2,this._ty=e+Math.max(0,(H-e-L-this._layout.height*this._k)/2),this._needsFit=!1}centerOn(C){let H=this._layout?.nodes.get(C);if(!H||!this._canvas)return;let L=Math.max(this._k,.8);this._k=L,this._tx=this._canvas.clientWidth/2-H.cx*L,this._ty=this._canvas.clientHeight/2-(H.y+this._opts.nodeH/2)*L}_zoomBy(C,H,L){let e=this._canvas.clientWidth,M=this._canvas.clientHeight,t=H??e/2,i=L??M/2,m=Math.min(i5,Math.max(N1,this._k*C));this._tx=t-(t-this._tx)*m/this._k,this._ty=i-(i-this._ty)*m/this._k,this._k=m,this._needsFit=!1,this._interacted=!0}_onWheel(C){C.preventDefault();let H=this._canvas.getBoundingClientRect(),L=C.deltaMode===1?C.deltaY*16:C.deltaY;this._zoomBy(Math.exp(-L*.0015),C.clientX-H.left,C.clientY-H.top)}_onPointerDown(C){if(C.target.closest(".controls"))return;let H=C.composedPath().find(L=>L instanceof Element&&L.hasAttribute("data-node"));if(this._pointers.size===0&&(this._downNode=H?.getAttribute("data-node")??null),this._canvas.setPointerCapture(C.pointerId),this._pointers.set(C.pointerId,{x:C.clientX,y:C.clientY}),this._moved=!1,this._pointers.size===1)this._dragStart={x:C.clientX,y:C.clientY,tx:this._tx,ty:this._ty};else if(this._pointers.size===2){let[L,e]=[...this._pointers.values()],M=this._canvas.getBoundingClientRect();this._pinchStart={dist:Math.hypot(L.x-e.x,L.y-e.y),k:this._k,cx:(L.x+e.x)/2-M.left,cy:(L.y+e.y)/2-M.top,tx:this._tx,ty:this._ty}}}_onPointerMove(C){if(this._pointers.has(C.pointerId)){if(this._pointers.set(C.pointerId,{x:C.clientX,y:C.clientY}),this._pointers.size===2&&this._pinchStart){let[H,L]=[...this._pointers.values()],e=this._pinchStart,M=Math.min(i5,Math.max(N1,e.k*Math.hypot(H.x-L.x,H.y-L.y)/e.dist));this._tx=e.cx-(e.cx-e.tx)*M/e.k,this._ty=e.cy-(e.cy-e.ty)*M/e.k,this._k=M,this._moved=!0,this._needsFit=!1,this._interacted=!0;return}if(this._dragStart){let H=C.clientX-this._dragStart.x,L=C.clientY-this._dragStart.y;Math.abs(H)+Math.abs(L)>4&&(this._moved=!0),this._moved&&(this._tx=this._dragStart.tx+H,this._ty=this._dragStart.ty+L,this._needsFit=!1,this._interacted=!0)}}}_onPointerUp(C){this._pointers.has(C.pointerId)&&(this._pointers.delete(C.pointerId),this._pointers.size<2&&(this._pinchStart=void 0),this._pointers.size===0&&(this._dragStart=void 0,!this._moved&&C.type==="pointerup"&&b(this,"node-selected",{id:this._downNode})))}_onKeyDown(C){if(C.key!=="Enter"&&C.key!==" ")return;let L=C.composedPath()[0]?.getAttribute?.("data-node");L&&(C.preventDefault(),b(this,"node-selected",{id:L}))}_dimmed(C){return this.context.has(C)?!0:this.spotlight!==null&&!this.spotlight.has(C)}_linkColor(C){return!C||!this.toggles.qualityColors||C.kind==="uplink"&&!C.scale?"var(--nv-edge-color)":_[C.level]}render(){if(!this.topology||!this._layout)return a;let C=this._opts,H=this._layout.nodes,L=new Map;for(let A of this.topology.links)L.set(`${A.source}|${A.target}`,A),L.set(`${A.target}|${A.source}`,A);let e=A=>this._nodes.get(A)?.name??A,M=[],t=[],i=[];for(let A of H.values()){if(!A.parent)continue;let o=H.get(A.parent),l=L.get(`${A.id}|${A.parent}`),v=this._linkColor(l),O=l?.kind==="inferred"?"5 5":a,y=this._dimmed(A.id)||this._dimmed(A.parent),w,Z;if(this.view==="infrastructure"&&A.row===0){let f=r5(o,A,C);t.push(h`<path class="edge ${y?"dim":""}" d=${f} stroke=${v} stroke-dasharray=${O}>
          ${l?h`<title>${r1(l,e)}</title>`:a}</path>`),w=(o.cx+A.cx)/2,Z=(o.y+C.nodeH+A.y)/2}else{let{trunk:f,drop:F,dropTop:Q}=M5(o,A,C);M.push(h`<path class="trunk ${y?"dim":""}" d=${f}></path>`),t.push(h`<path class="edge ${y?"dim":""}" d=${F} stroke=${v} stroke-dasharray=${O}>
          ${l?h`<title>${r1(l,e)}</title>`:a}</path>`),w=A.cx,Z=(Q+A.y)/2}let c=this.toggles.linkLabels?u1(l):null;if(c&&!y){let f=c.length*6+12;i.push(h`<g class="chip" transform="translate(${w-f/2},${Z-8})">
          <rect width=${f} height="16" rx="8" stroke=${v}></rect>
          <text x=${f/2} y="11.5" fill=${v}>${c}</text>
          ${l?h`<title>${r1(l,e)}</title>`:a}
        </g>`)}}let m=[];if(this.toggles.meshLinks){let A=this.view==="infrastructure"?C.nodeH/2:24;for(let o of this.topology.links){if(o.tree||o.kind==="uplink"||o.kind==="inferred")continue;let l=H.get(o.source),v=H.get(o.target);if(!l||!v||this.spotlight&&!(o.source===this.selected||o.target===this.selected))continue;let O=l.cx,y=l.y+A,w=v.cx,Z=v.y+A,c=(O+w)/2,f=(y+Z)/2-Math.min(80,Math.abs(w-O)/4)-10;m.push(h`<path class="mesh" d=${`M${O},${y}Q${c},${f} ${w},${Z}`}
          stroke=${this.toggles.qualityColors?_[o.level]:"var(--nv-edge-color)"}>
          <title>${r1(o,e)}</title></path>`)}}let p=[...H.values()].map(A=>{let o=this._nodes.get(A.id);return o?this.view==="infrastructure"?this._renderCard(o,A):this._renderIcon(o,A):a});return d`
      <div
        class="canvas"
        @wheel=${this._onWheel}
        @pointerdown=${this._onPointerDown}
        @pointermove=${this._onPointerMove}
        @pointerup=${this._onPointerUp}
        @pointercancel=${this._onPointerUp}
        @keydown=${this._onKeyDown}
      >
        <svg>
          <g transform="translate(${this._tx},${this._ty}) scale(${this._k})">
            <g>${M}</g>
            <g>${m}</g>
            <g>${t}</g>
            <g>${i}</g>
            <g>${p}</g>
          </g>
        </svg>
        <div class="controls">
          ${this._button(Z2,this.localize("zoom_selected"),()=>this.selected?this.centerOn(this.selected):this.resetView())}
          ${this._button(g2,this.localize("zoom_fit"),()=>this.fit())}
          ${this._button(R2,this.localize("zoom_in"),()=>this._zoomBy(1.25))}
          ${this._button(B2,this.localize("zoom_out"),()=>this._zoomBy(.8))}
        </div>
      </div>
    `}_button(C,H,L){return d`<button title=${H} aria-label=${H} @click=${L}>
      <svg viewBox="0 0 24 24"><path d=${C}></path></svg>
    </button>`}_statusColor(C){return C.available===!0?"var(--nv-good-color)":C.available===!1?"var(--nv-poor-color)":"var(--nv-unknown-color)"}_renderIcon(C,H){let L=H.cx,e=H.y+24,M=C.id===this.selected,t=C.available===!1,i=R[C.protocol]??"var(--primary-color)",m=C.virtual?C.role==="hub"?"":this.localize(`protocol_${C.protocol}`):C.area_name??C.model??"";return h`<g class="node ${this._dimmed(C.id)?"dim":""} ${t?"offline":""}"
        data-node=${C.id} role="button" tabindex="0" aria-label=${C.name}>
      <title>${C.name}${C.model?`
${C.model}`:""}</title>
      ${M?h`<circle class="selection" cx=${L} cy=${e} r="28"></circle>`:a}
      <circle class="disc ${C.virtual?"virtual":""}" cx=${L} cy=${e} r="22" stroke=${i}></circle>
      <path class="icon" d=${L1(C)} transform="translate(${L-12},${e-12})"
        fill=${C.virtual?i:"var(--primary-text-color)"}></path>
      ${C.virtual?a:h`<circle class="status" cx=${L+16} cy=${e-16} r="5" fill=${this._statusColor(C)}></circle>`}
      ${C.technologies.includes("matter")?h`<g class="badge" transform="translate(${L-23},${e+9})">
            <circle cx="7" cy="7" r="7"></circle><text x="7" y="10.5">M</text></g>`:a}
      <text class="label" x=${L} y=${H.y+62}>${M1(C.name,18)}</text>
      <text class="sublabel" x=${L} y=${H.y+75}>${M1(m,20)}</text>
    </g>`}_renderCard(C,H){let{nodeW:L,nodeH:e}=e5,M=H.x,t=H.y,i=C.id===this.selected,m=R[C.protocol]??"var(--primary-color)",p=this.topology.nodes.filter(o=>o.parent===C.id).length,A=C.virtual?C.role==="hub"?this.localize("devices",{count:this.topology.nodes.filter(o=>!o.virtual).length}):this.localize(`protocol_${C.protocol}`):[this.localize(`role_${C.role}`),C.area_name].filter(Boolean).join(" \xB7 ");return h`<g class="node card ${this._dimmed(C.id)?"dim":""} ${C.available===!1?"offline":""}"
        data-node=${C.id} role="button" tabindex="0" aria-label=${C.name}>
      <title>${C.name}${C.model?`
${C.model}`:""}</title>
      <rect class="card-bg ${i?"selected":""}" x=${M} y=${t} width=${L} height=${e} rx="12"></rect>
      <rect x=${M} y=${t+10} width="4" height=${e-20} rx="2" fill=${m}></rect>
      <circle class="card-icon-bg" cx=${M+32} cy=${t+e/2} r="18"></circle>
      <path d=${L1(C)} transform="translate(${M+20},${t+e/2-12})" fill=${m}></path>
      <text class="card-title" x=${M+60} y=${t+27}>${M1(C.name,22)}</text>
      <text class="card-sub" x=${M+60} y=${t+45}>${M1(A,28)}</text>
      ${C.virtual?a:h`<circle cx=${M+L-14} cy=${t+14} r="5" fill=${this._statusColor(C)}></circle>`}
      ${p?h`<text class="card-count" x=${M+L-12} y=${t+e-12}>${p} ↓</text>`:a}
    </g>`}};g.styles=P`
    :host {
      display: block;
      position: relative;
      width: 100%;
      height: 100%;
    }
    .canvas {
      position: absolute;
      inset: 0;
      overflow: hidden;
      touch-action: none;
      cursor: grab;
      user-select: none;
    }
    .canvas:active {
      cursor: grabbing;
    }
    svg {
      width: 100%;
      height: 100%;
      display: block;
    }
    .trunk {
      fill: none;
      stroke: var(--nv-edge-color);
      stroke-width: 1.5;
    }
    .edge {
      fill: none;
      stroke-width: 2;
    }
    .mesh {
      fill: none;
      stroke-width: 1.25;
      stroke-dasharray: 3 4;
      opacity: 0.55;
    }
    .dim {
      opacity: 0.18;
    }
    .chip rect {
      fill: var(--card-background-color, #fff);
      stroke-width: 1;
    }
    .chip text {
      font-size: 10px;
      font-weight: 500;
      text-anchor: middle;
      font-family: var(--ha-font-family-body, Roboto, sans-serif);
    }
    .node {
      cursor: pointer;
    }
    .node:focus {
      outline: none;
    }
    .disc {
      fill: var(--card-background-color, #fff);
      stroke-width: 2.5;
    }
    .disc.virtual {
      fill: var(--secondary-background-color, #f5f5f5);
    }
    .offline .disc {
      stroke-dasharray: 4 3;
      fill: var(--secondary-background-color, #f5f5f5);
    }
    .offline .icon {
      opacity: 0.45;
    }
    .selection {
      fill: none;
      stroke: var(--primary-color);
      stroke-width: 3;
    }
    .status {
      stroke: var(--card-background-color, #fff);
      stroke-width: 2;
    }
    .badge circle {
      fill: var(--nv-matter-color);
    }
    .badge text {
      fill: #fff;
      font-size: 9px;
      font-weight: 700;
      text-anchor: middle;
      font-family: var(--ha-font-family-body, Roboto, sans-serif);
    }
    .label,
    .sublabel {
      text-anchor: middle;
      font-family: var(--ha-font-family-body, Roboto, sans-serif);
    }
    .label {
      font-size: 11px;
      font-weight: 500;
      fill: var(--primary-text-color);
    }
    .sublabel {
      font-size: 10px;
      fill: var(--secondary-text-color);
    }
    .card-bg {
      fill: var(--card-background-color, #fff);
      stroke: var(--divider-color);
      stroke-width: 1;
    }
    .card-bg.selected {
      stroke: var(--primary-color);
      stroke-width: 2.5;
    }
    .card-icon-bg {
      fill: var(--secondary-background-color, #f5f5f5);
    }
    .card-title {
      font-size: 13px;
      font-weight: 500;
      fill: var(--primary-text-color);
      font-family: var(--ha-font-family-body, Roboto, sans-serif);
    }
    .card-sub,
    .card-count {
      font-size: 11px;
      fill: var(--secondary-text-color);
      font-family: var(--ha-font-family-body, Roboto, sans-serif);
    }
    .card-count {
      text-anchor: end;
    }
    .controls {
      position: absolute;
      left: 16px;
      bottom: 16px;
      display: flex;
      flex-direction: column;
      background: var(--card-background-color, #fff);
      border-radius: 12px;
      box-shadow: var(--ha-card-box-shadow, 0 2px 6px rgba(0, 0, 0, 0.15));
      border: 1px solid var(--divider-color);
      overflow: hidden;
    }
    .controls button {
      width: 40px;
      height: 40px;
      border: none;
      background: none;
      color: var(--primary-text-color);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .controls button:hover {
      background: var(--secondary-background-color);
    }
    .controls svg {
      width: 20px;
      height: 20px;
      fill: currentColor;
    }
  `,n([s({attribute:!1})],g.prototype,"topology",2),n([s({attribute:!1})],g.prototype,"visible",2),n([s({attribute:!1})],g.prototype,"context",2),n([s({attribute:!1})],g.prototype,"spotlight",2),n([s({attribute:!1})],g.prototype,"toggles",2),n([s({attribute:!1})],g.prototype,"localize",2),n([s()],g.prototype,"view",2),n([s()],g.prototype,"selected",2),n([s({type:Number})],g.prototype,"fitToken",2),n([s({type:Number})],g.prototype,"topInset",2),n([x()],g.prototype,"_tx",2),n([x()],g.prototype,"_ty",2),n([x()],g.prototype,"_k",2),n([A1(".canvas")],g.prototype,"_canvas",2),g=n([E("nv-graph")],g);var N5=["coordinator","border_router","leader","router","reed","end_device","sleepy_end_device","unknown"],B=class extends k{constructor(){super(...arguments);this.view="topology";this._collapsed=new Set(["areas","manufacturers","sources"])}_setFilter(C,H,L){let e={...this.filters,[C]:new Set(this.filters[C])},M=e[C];L?M.add(H):M.delete(H),b(this,"filters-changed",e)}_toggle(C,H){b(this,"toggles-changed",{...this.toggles,[C]:H})}_collapse(C){let H=new Set(this._collapsed);H.has(C)?H.delete(C):H.add(C),this._collapsed=H}render(){let C=this.localize;if(!this.filters||!this.toggles)return a;let H=this.counts,L=[...H?.areas.keys()??[]].sort((M,t)=>M.localeCompare(t)),e=[...H?.manufacturers.keys()??[]].sort((M,t)=>M.localeCompare(t));return d`
      <div class="tabs" role="tablist">
        ${this._tab("topology",c2,C("view_topology"))}
        ${this._tab("infrastructure",V1,C("view_infrastructure"))}
      </div>

      <label class="search">
        <svg viewBox="0 0 24 24"><path d=${y2}></path></svg>
        <input
          type="search"
          .value=${this.filters.search}
          placeholder=${C("search")}
          aria-label=${C("search")}
          @input=${M=>b(this,"filters-changed",{...this.filters,search:M.target.value})}
        />
      </label>

      <div class="toggles">
        ${this.view==="topology"?this._switch("endDevices",C("toggle_end_devices")):a}
        ${this._switch("meshLinks",C("toggle_mesh_links"))}
        ${this._switch("linkLabels",C("toggle_link_labels"))}
        ${this._switch("qualityColors",C("toggle_quality_colors"))}
        ${this._switch("spotlight",C("toggle_spotlight"))}
      </div>

      ${this._section("status",C("section_status"),["online","offline","unknown"].filter(M=>H?.status.get(M)).map(M=>this._check("status",M,C(`status_${M}`),H?.status.get(M)??0,_[M==="online"?"good":M==="offline"?"poor":"unknown"])))}
      ${this._section("roles",C("section_roles"),N5.filter(M=>H?.roles.get(M)).map(M=>this._check("roles",M,C(`role_${M}`),H?.roles.get(M)??0)))}
      ${this._section("quality",C("section_quality"),["good","fair","poor","unknown"].filter(M=>H?.quality.get(M)).map(M=>this._check("quality",M,C(`quality_${M}`),H?.quality.get(M)??0,_[M])))}
      ${L.length?this._section("areas",C("section_areas"),L.map(M=>this._check("areas",M,M,H?.areas.get(M)??0))):a}
      ${e.length?this._section("manufacturers",C("section_manufacturers"),e.map(M=>this._check("manufacturers",M,M,H?.manufacturers.get(M)??0))):a}
      ${this._section("sources",C("section_sources"),this._renderSources())}
      ${this._section("legend",C("section_legend"),this._renderLegend())}

      <button class="clear" @click=${()=>b(this,"filters-cleared")}>
        ${C("clear_filters")}
      </button>
    `}_tab(C,H,L){let e=this.view===C;return d`<button
      role="tab"
      aria-selected=${e}
      class=${e?"active":""}
      @click=${()=>b(this,"view-changed",C)}
    >
      <svg viewBox="0 0 24 24"><path d=${H}></path></svg>${L}
    </button>`}_switch(C,H){return d`<label class="switch">
      <span>${H}</span>
      <input
        type="checkbox"
        role="switch"
        .checked=${this.toggles[C]}
        @change=${L=>this._toggle(C,L.target.checked)}
      />
    </label>`}_section(C,H,L){let e=this._collapsed.has(C);return d`<section>
      <button class="section-header" aria-expanded=${!e} @click=${()=>this._collapse(C)}>
        <span>${H}</span>
        <svg viewBox="0 0 24 24"><path d=${e?l2:v2}></path></svg>
      </button>
      ${e?a:d`<div class="section-body">${L}</div>`}
    </section>`}_check(C,H,L,e,M){let t=this.filters[C].has(H);return d`<label class="check">
      <input
        type="checkbox"
        .checked=${t}
        @change=${i=>this._setFilter(C,H,i.target.checked)}
      />
      ${M?d`<span class="dot" style="background:${M}"></span>`:a}
      <span class="text">${L}</span>
      <span class="count">${e}</span>
    </label>`}_renderSources(){let C=this.localize,H=this.topology?.sources??{};return["zha","matter","thread","otbr"].map(L=>{let e=H[L],M=e?.available,t=L==="otbr"&&e?.api?` (${e.api}, ${e.routers} routers)`:"";return d`<div class="source" title=${e?.error??""}>
        <span class="dot" style="background:${M?_.good:_.unknown}"></span>
        <span class="text">${C(`source_${L}`)}</span>
        <span class="count">${M?`${C("source_ok")}${t}`:C("source_missing")}</span>
      </div>`})}_renderLegend(){let C=this.localize;return d`
      ${["zigbee","thread","ip"].map(H=>d`<div class="legend"><span class="ring" style="border-color:${R[H]}"></span>${C(`protocol_${H}`)}</div>`)}
      <div class="legend"><span class="badge">M</span>${C("tech_matter")}</div>
      ${["good","fair","poor"].map(H=>d`<div class="legend"><span class="line" style="background:${_[H]}"></span>${C(`quality_${H}`)}</div>`)}
      <div class="legend"><span class="line dashed"></span>${C("link_kind_inferred")}</div>
      <div class="legend"><span class="line mesh"></span>${C("toggle_mesh_links")}</div>
    `}};B.styles=P`
    :host {
      display: block;
      padding: 12px 12px 24px;
      box-sizing: border-box;
      font-family: var(--ha-font-family-body, Roboto, sans-serif);
      color: var(--primary-text-color);
    }
    svg {
      width: 20px;
      height: 20px;
      fill: currentColor;
      flex: none;
    }
    .tabs {
      display: flex;
      gap: 4px;
      padding: 4px;
      border-radius: 12px;
      background: var(--secondary-background-color);
      margin-bottom: 12px;
    }
    .tabs button {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      border: none;
      border-radius: 9px;
      padding: 8px 6px;
      font: inherit;
      font-size: 14px;
      background: none;
      color: var(--secondary-text-color);
      cursor: pointer;
    }
    .tabs button.active {
      background: var(--card-background-color);
      color: var(--primary-color);
      font-weight: 500;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
    }
    .search {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 0 12px;
      height: 40px;
      border-radius: 10px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color);
      color: var(--secondary-text-color);
      margin-bottom: 8px;
    }
    .search input {
      flex: 1;
      border: none;
      outline: none;
      background: none;
      font: inherit;
      color: var(--primary-text-color);
      min-width: 0;
    }
    .toggles {
      border-bottom: 1px solid var(--divider-color);
      padding: 4px 0 8px;
    }
    .switch {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 4px;
      font-size: 14px;
      cursor: pointer;
    }
    .switch input {
      appearance: none;
      width: 36px;
      height: 20px;
      border-radius: 10px;
      background: var(--switch-unchecked-track-color, var(--disabled-color, #bdbdbd));
      position: relative;
      cursor: pointer;
      transition: background 0.2s;
      margin: 0;
      flex: none;
    }
    .switch input::after {
      content: "";
      position: absolute;
      top: 2px;
      left: 2px;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: #fff;
      transition: transform 0.2s;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
    }
    .switch input:checked {
      background: var(--switch-checked-track-color, var(--primary-color));
    }
    .switch input:checked::after {
      transform: translateX(16px);
    }
    .switch input:focus-visible,
    .check input:focus-visible,
    button:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }
    section {
      border-bottom: 1px solid var(--divider-color);
    }
    .section-header {
      display: flex;
      width: 100%;
      align-items: center;
      justify-content: space-between;
      padding: 12px 4px;
      border: none;
      background: none;
      font: inherit;
      font-size: 14px;
      font-weight: 500;
      color: var(--primary-text-color);
      cursor: pointer;
    }
    .section-header svg {
      color: var(--secondary-text-color);
    }
    .section-body {
      padding-bottom: 8px;
    }
    .check,
    .source {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 6px 4px;
      font-size: 14px;
      cursor: pointer;
    }
    .source {
      cursor: default;
      font-size: 13px;
    }
    .check input {
      width: 18px;
      height: 18px;
      margin: 0;
      accent-color: var(--primary-color);
      flex: none;
    }
    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex: none;
    }
    .text {
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .count {
      color: var(--secondary-text-color);
      font-size: 12px;
    }
    .legend {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 4px;
      font-size: 13px;
      color: var(--secondary-text-color);
    }
    .ring {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      border: 2.5px solid;
      box-sizing: border-box;
    }
    .badge {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: var(--nv-matter-color);
      color: #fff;
      font-size: 9px;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .line {
      width: 18px;
      height: 3px;
      border-radius: 2px;
    }
    .line.dashed {
      background: repeating-linear-gradient(90deg, var(--nv-edge-color) 0 4px, transparent 4px 7px);
    }
    .line.mesh {
      height: 2px;
      background: repeating-linear-gradient(90deg, var(--nv-good-color) 0 3px, transparent 3px 6px);
    }
    .clear {
      margin-top: 12px;
      border: none;
      background: none;
      color: var(--primary-color);
      font: inherit;
      font-size: 14px;
      cursor: pointer;
      padding: 8px 4px;
    }
  `,n([s({attribute:!1})],B.prototype,"topology",2),n([s({attribute:!1})],B.prototype,"counts",2),n([s({attribute:!1})],B.prototype,"filters",2),n([s({attribute:!1})],B.prototype,"toggles",2),n([s({attribute:!1})],B.prototype,"localize",2),n([s()],B.prototype,"view",2),n([x()],B.prototype,"_collapsed",2),B=n([E("nv-sidebar")],B);var W5=new Set(["end_device","sleepy_end_device","reed","unknown"]),I5=r=>!r.virtual&&W5.has(r.role),o5=r=>r.available===!0?"online":r.available===!1?"offline":"unknown";function a5(r){let V=new Map;for(let H of r.links)V.set(`${H.source}|${H.target}`,H),V.set(`${H.target}|${H.source}`,H);let C=new Map;for(let H of r.nodes){if(!H.parent)continue;let L=V.get(`${H.id}|${H.parent}`);L&&C.set(H.id,L)}return C}function z5(r){return r.search.trim()!==""||r.status.size>0||r.roles.size>0||r.quality.size>0||r.areas.size>0||r.manufacturers.size>0}function G5(r){let V=r.attrs??{};return[r.name,r.model,r.manufacturer,r.area_name,r.id,V.ieee,V.nwk,V.ext_address,V.rloc16,V.hostname,...V.matter?.ip_addresses??[]].filter(Boolean).join(" ").toLowerCase()}function U5(r,V,C){let H=V.search.trim().toLowerCase();return!(H&&!H.split(/\s+/).every(L=>G5(r).includes(L))||V.status.size&&!V.status.has(o5(r))||V.roles.size&&!V.roles.has(r.role)||V.quality.size&&!V.quality.has(C)||V.areas.size&&!V.areas.has(r.area_name??"")||V.manufacturers.size&&!V.manufacturers.has(r.manufacturer??""))}function A5(r,V){return r.id==="hub"||V===null||r.network===V}function W1(r){let V=new Map;for(let C of r.nodes)C.virtual||!C.network||V.set(C.network,(V.get(C.network)??0)+1);return r.networks.map(C=>C.id).sort((C,H)=>(V.get(H)??0)-(V.get(C)??0))}function d5(r,V,C,H,L=null){let e=new Map(r.nodes.map(o=>[o.id,o])),M=a5(r),t=H==="infrastructure"||!C.endDevices,i=z5(V),m=new Set;for(let o of r.nodes)if(A5(o,L)&&!(t&&I5(o))){if(o.virtual){i||m.add(o.id);continue}(!i||U5(o,V,M.get(o.id)?.level??"unknown"))&&m.add(o.id)}let p=new Set(m),A=new Set;for(let o of m){let l=e.get(o)?.parent,v=0;for(;l&&!p.has(l)&&v++<64;)p.add(l),e.get(l)?.virtual||A.add(l),l=e.get(l)?.parent}return p.add("hub"),{visible:p,context:A}}function p5(r,V){let C=new Set([V]),H=new Map(r.nodes.map(t=>[t.id,t])),L=H.get(V)?.parent;for(;L&&!C.has(L);)C.add(L),L=H.get(L)?.parent;let e=new Map;for(let t of r.nodes){if(!t.parent)continue;let i=e.get(t.parent)??[];i.push(t.id),e.set(t.parent,i)}let M=[...e.get(V)??[]];for(;M.length;){let t=M.pop();C.has(t)||(C.add(t),M.push(...e.get(t)??[]))}for(let t of r.links)t.source===V&&C.add(t.target),t.target===V&&C.add(t.source);return C}function n5(r,V=null){let C=a5(r),H={status:new Map,roles:new Map,quality:new Map,areas:new Map,manufacturers:new Map},L=(e,M)=>{M==null||M===""||e.set(M,(e.get(M)??0)+1)};for(let e of r.nodes)e.virtual||!A5(e,V)||(L(H.status,o5(e)),L(H.roles,e.role),L(H.quality,C.get(e.id)?.level??"unknown"),L(H.areas,e.area_name),L(H.manufacturers,e.manufacturer));return H}var m5={title:"Mesh Networks",refresh:"Refresh",deep_scan:"Deep scan",deep_scan_help:"Refresh and query the OpenThread Border Router for mesh diagnostics",zigbee_scan:"Zigbee topology scan",zigbee_scan_help:"Ask every Zigbee router for its neighbor table (takes a few minutes)",zigbee_scan_started:"Zigbee topology scan started. Refresh in a few minutes.",updated:"Updated {time}",loading:"Loading topology\u2026",load_error:"Could not load the topology: {error}",no_devices:"No Zigbee, Thread or Matter devices found.",no_matches:"No device matches the filters.",view_topology:"Topology",view_infrastructure:"Infrastructure",toggle_end_devices:"End devices",toggle_mesh_links:"Mesh links",toggle_link_labels:"Link labels",toggle_spotlight:"Selection spotlight",toggle_quality_colors:"Color by link quality",search:"Search devices",section_networks:"Networks",section_status:"Device status",section_roles:"Role",section_quality:"Link quality",section_areas:"Areas",section_manufacturers:"Manufacturers",section_sources:"Data sources",section_legend:"Legend",clear_filters:"Clear filters",status_online:"Online",status_offline:"Offline",status_unknown:"Unknown",quality_good:"Good",quality_fair:"Fair",quality_poor:"Poor",quality_unknown:"Unknown",role_hub:"Home Assistant",role_network:"Network",role_coordinator:"Coordinator",role_border_router:"Border router",role_leader:"Leader",role_router:"Router",role_reed:"Router eligible end device",role_end_device:"End device",role_sleepy_end_device:"Sleepy end device",role_unknown:"Unknown",protocol_zigbee:"Zigbee",protocol_thread:"Thread",protocol_ip:"Wi-Fi / Ethernet",protocol_hub:"Home Assistant",tech_matter:"Matter",source_zha:"ZHA",source_matter:"Matter",source_thread:"Thread",source_otbr:"OpenThread Border Router",source_ok:"connected",source_missing:"not available",zoom_in:"Zoom in",zoom_out:"Zoom out",zoom_fit:"Fit to screen",zoom_selected:"Center on selection",toggle_sidebar:"Toggle filters",close:"Close",tab_overview:"Overview",tab_links:"Links",tab_ping:"Ping",tab_entities:"Entities",tab_raw:"Raw data",open_device:"Device page",interview:"Re-interview",interview_done:"Interview finished.",matter_diagnostics:"Matter diagnostics",copy:"Copy",copied:"Copied",section_general:"General",section_connection:"Connection",section_zigbee:"Zigbee",section_thread:"Thread",section_matter:"Matter",section_wifi:"Wi-Fi",section_border_router:"Border router",section_network:"Network",field_role:"Role",field_network:"Network",field_area:"Area",field_manufacturer:"Manufacturer",field_model:"Model",field_firmware:"Firmware",field_status:"Status",field_last_seen:"Last seen",field_parent:"Parent",field_link:"Link to parent",field_children:"Children",field_neighbors:"Radio neighbors",field_hops:"Hops from Home Assistant",field_lqi:"LQI",field_rssi:"RSSI",field_ieee:"IEEE address",field_nwk:"Network address",field_device_type:"Device type",field_power_source:"Power source",field_rx_on:"Receiver on when idle",field_quirk:"Quirk",field_ext_address:"Extended address",field_rloc16:"RLOC16",field_channel:"Channel",field_pan_id:"PAN ID",field_ext_pan_id:"Extended PAN ID",field_partition:"Partition ID",field_ip:"IP addresses",field_node_id:"Node ID",field_vendor_product:"Vendor / product ID",field_serial:"Serial number",field_reboots:"Reboots",field_uptime:"Uptime",field_boot_reason:"Last boot reason",field_commissioned:"Commissioned",field_last_interview:"Last interview",field_bssid:"BSSID",field_vendor:"Vendor",field_thread_version:"Thread version",field_preferred:"Preferred network",field_border_routers:"Border routers",field_partitions:"Partitions",field_dataset:"Dataset stored in Home Assistant",field_hostname:"Hostname",field_radio:"Radio",yes:"Yes",no:"No",links_none:"No radio links reported for this device.",link_kind_uplink:"Uplink",link_kind_mesh:"Mesh",link_kind_child:"Parent / child",link_kind_inferred:"Estimated",link_in_tree:"Used in tree",link_neighbor:"Neighbor",link_quality:"Quality",link_metrics:"Metrics",ping_count:"Count",ping_interval:"Interval",ping_method:"Method",ping_method_icmp:"ICMP via Matter server",ping_method_read:"Attribute read",ping_address:"Address",ping_start:"Start",ping_stop:"Stop",ping_clear:"Clear",ping_sent:"Sent",ping_received:"Received",ping_loss:"Loss",ping_min:"Min",ping_avg:"Avg",ping_max:"Max",ping_ok:"Reply",ping_fail:"No reply",ping_unsupported:"This node cannot be pinged.",ping_hint_zigbee:"Reads the ZCL version from the Basic cluster without cache. Each reply is a full round trip through the mesh.",ping_hint_sleepy:"Sleepy end devices only poll their parent every few seconds or minutes. Timeouts are normal for them.",ping_hint_matter:"ICMP lets the Matter server ping every known address of the node; attribute read measures a full Matter round trip.",ping_hint_icmp:"Sends an ICMP echo from the Home Assistant host.",entities_none:"No entities.",entities_controls:"Controls",entities_sensors:"Sensors",entities_config:"Configuration",entities_diagnostic:"Diagnostic",raw_loading:"Loading\u2026",issue_more:"{count} more",issue_show:"Show devices",issue_dismiss:"Dismiss",issue_thread_partitioned:"Thread network {network} is split into {partitions} partitions. Devices in different partitions cannot reach each other.",issue_thread_multiple_networks:"{count} Thread networks found ({networks}). Border routers only extend the network they belong to; join them to the preferred network to strengthen your mesh.",issue_offline:"{count} {protocol} devices are offline.",issue_weak_links:"{count} devices have a weak connection to their parent.",issue_zigbee_unknown_neighbors:"{count} devices in Zigbee neighbor tables are unknown to ZHA (removed or foreign devices).",issue_zigbee_no_neighbors:"{count} Zigbee routers report no neighbors. Run a Zigbee topology scan.",issue_placement_inferred:"{count} devices have no link data; their position is estimated (dashed lines).",unknown:"Unknown",never:"never",devices:"{count} devices",hub_name:"Home Assistant"},Q5={title:"Mesh-Netzwerke",refresh:"Aktualisieren",deep_scan:"Tiefenscan",deep_scan_help:"Aktualisieren und Mesh-Diagnose vom OpenThread Border Router abfragen",zigbee_scan:"Zigbee-Topologiescan",zigbee_scan_help:"Jeden Zigbee-Router nach seiner Nachbartabelle fragen (dauert einige Minuten)",zigbee_scan_started:"Zigbee-Topologiescan gestartet. In einigen Minuten aktualisieren.",updated:"Stand {time}",loading:"Topologie wird geladen\u2026",load_error:"Topologie konnte nicht geladen werden: {error}",no_devices:"Keine Zigbee-, Thread- oder Matter-Ger\xE4te gefunden.",no_matches:"Kein Ger\xE4t passt zu den Filtern.",view_topology:"Topologie",view_infrastructure:"Infrastruktur",toggle_end_devices:"Endger\xE4te",toggle_mesh_links:"Mesh-Verbindungen",toggle_link_labels:"Verbindungswerte",toggle_spotlight:"Auswahl hervorheben",toggle_quality_colors:"Nach Verbindungsqualit\xE4t f\xE4rben",search:"Ger\xE4te suchen",section_networks:"Netzwerke",section_status:"Ger\xE4testatus",section_roles:"Rolle",section_quality:"Verbindungsqualit\xE4t",section_areas:"Bereiche",section_manufacturers:"Hersteller",section_sources:"Datenquellen",section_legend:"Legende",clear_filters:"Filter zur\xFCcksetzen",status_online:"Online",status_offline:"Offline",status_unknown:"Unbekannt",quality_good:"Gut",quality_fair:"Mittel",quality_poor:"Schwach",quality_unknown:"Unbekannt",role_network:"Netzwerk",role_coordinator:"Koordinator",role_border_router:"Border Router",role_leader:"Leader",role_router:"Router",role_reed:"Router-f\xE4higes Endger\xE4t",role_end_device:"Endger\xE4t",role_sleepy_end_device:"Schlafendes Endger\xE4t",role_unknown:"Unbekannt",protocol_ip:"WLAN / Ethernet",source_ok:"verbunden",source_missing:"nicht verf\xFCgbar",zoom_in:"Vergr\xF6\xDFern",zoom_out:"Verkleinern",zoom_fit:"An Bildschirm anpassen",zoom_selected:"Auswahl zentrieren",toggle_sidebar:"Filter ein-/ausblenden",close:"Schlie\xDFen",tab_overview:"\xDCbersicht",tab_links:"Verbindungen",tab_entities:"Entit\xE4ten",tab_raw:"Rohdaten",open_device:"Ger\xE4teseite",interview:"Neu abfragen",interview_done:"Abfrage abgeschlossen.",matter_diagnostics:"Matter-Diagnose",copy:"Kopieren",copied:"Kopiert",section_general:"Allgemein",section_connection:"Verbindung",section_wifi:"WLAN",section_network:"Netzwerk",field_role:"Rolle",field_network:"Netzwerk",field_area:"Bereich",field_manufacturer:"Hersteller",field_model:"Modell",field_firmware:"Firmware",field_status:"Status",field_last_seen:"Zuletzt gesehen",field_parent:"\xDCbergeordnetes Ger\xE4t",field_link:"Verbindung zum Elternger\xE4t",field_children:"Kindger\xE4te",field_neighbors:"Funknachbarn",field_hops:"Hops ab Home Assistant",field_ieee:"IEEE-Adresse",field_nwk:"Netzwerkadresse",field_device_type:"Ger\xE4tetyp",field_power_source:"Stromversorgung",field_rx_on:"Empf\xE4nger im Leerlauf aktiv",field_ext_address:"Erweiterte Adresse",field_channel:"Kanal",field_ext_pan_id:"Erweiterte PAN-ID",field_partition:"Partitions-ID",field_ip:"IP-Adressen",field_node_id:"Node-ID",field_vendor_product:"Hersteller- / Produkt-ID",field_serial:"Seriennummer",field_reboots:"Neustarts",field_uptime:"Laufzeit",field_boot_reason:"Letzter Startgrund",field_commissioned:"In Betrieb genommen",field_last_interview:"Letzte Abfrage",field_vendor:"Hersteller",field_thread_version:"Thread-Version",field_preferred:"Bevorzugtes Netzwerk",field_partitions:"Partitionen",field_dataset:"Datensatz in Home Assistant gespeichert",field_radio:"Funkmodul",yes:"Ja",no:"Nein",links_none:"F\xFCr dieses Ger\xE4t sind keine Funkverbindungen bekannt.",link_kind_mesh:"Mesh",link_kind_child:"Eltern / Kind",link_kind_inferred:"Gesch\xE4tzt",link_in_tree:"Im Baum verwendet",link_neighbor:"Nachbar",link_quality:"Qualit\xE4t",link_metrics:"Messwerte",ping_count:"Anzahl",ping_interval:"Intervall",ping_method:"Methode",ping_method_icmp:"ICMP \xFCber den Matter-Server",ping_method_read:"Attribut lesen",ping_address:"Adresse",ping_stop:"Stopp",ping_clear:"Leeren",ping_sent:"Gesendet",ping_received:"Empfangen",ping_loss:"Verlust",ping_ok:"Antwort",ping_fail:"Keine Antwort",ping_unsupported:"Dieses Ger\xE4t l\xE4sst sich nicht anpingen.",ping_hint_zigbee:"Liest die ZCL-Version aus dem Basic-Cluster ohne Cache. Jede Antwort ist ein vollst\xE4ndiger Weg durch das Mesh.",ping_hint_sleepy:"Schlafende Endger\xE4te fragen ihr Elternger\xE4t nur alle paar Sekunden oder Minuten ab. Zeit\xFCberschreitungen sind bei ihnen normal.",ping_hint_matter:"ICMP l\xE4sst den Matter-Server jede bekannte Adresse des Ger\xE4ts anpingen; \u201EAttribut lesen\u201C misst einen vollst\xE4ndigen Matter-Roundtrip.",ping_hint_icmp:"Sendet ein ICMP-Echo vom Home-Assistant-Host.",entities_none:"Keine Entit\xE4ten.",entities_controls:"Steuerelemente",entities_sensors:"Sensoren",entities_config:"Konfiguration",entities_diagnostic:"Diagnose",raw_loading:"Wird geladen\u2026",issue_more:"{count} weitere",issue_show:"Ger\xE4te zeigen",issue_dismiss:"Ausblenden",issue_thread_partitioned:"Das Thread-Netzwerk {network} ist in {partitions} Partitionen geteilt. Ger\xE4te in verschiedenen Partitionen erreichen sich nicht.",issue_thread_multiple_networks:"{count} Thread-Netzwerke gefunden ({networks}). Border Router erweitern nur ihr eigenes Netzwerk; im bevorzugten Netzwerk st\xE4rken sie das Mesh.",issue_offline:"{count} {protocol}-Ger\xE4te sind offline.",issue_weak_links:"{count} Ger\xE4te haben eine schwache Verbindung zu ihrem Elternger\xE4t.",issue_zigbee_unknown_neighbors:"{count} Ger\xE4te in Zigbee-Nachbartabellen sind ZHA unbekannt (entfernte oder fremde Ger\xE4te).",issue_zigbee_no_neighbors:"{count} Zigbee-Router melden keine Nachbarn. Einen Zigbee-Topologiescan starten.",issue_placement_inferred:"{count} Ger\xE4te haben keine Verbindungsdaten; ihre Position ist gesch\xE4tzt (gestrichelte Linien).",unknown:"Unbekannt",never:"nie",devices:"{count} Ger\xE4te"},K5={en:m5,de:Q5};function I1(r){let V=(r??"en").split("-")[0],C=K5[V]??{};return(H,L)=>{let e=C[H]??m5[H]??H;if(L)for(let[M,t]of Object.entries(L))e=e.replaceAll(`{${M}}`,String(t));return e}}var S1=()=>({search:"",status:new Set,roles:new Set,quality:new Set,areas:new Set,manufacturers:new Set});var v5="net-visualizer-settings",q5=6e4,l5={endDevices:!0,meshLinks:!1,linkLabels:!0,spotlight:!0,qualityColors:!0};function j5(){try{return JSON.parse(localStorage.getItem(v5)??"{}")}catch{return{}}}var u=class extends k{constructor(){super();this.narrow=!1;this.dark=!1;this._loading=!1;this._deepScan=!1;this._error=null;this._filters=S1();this._toggles={...l5};this._view="topology";this._network=null;this._selected=null;this._sidebarOpen=!0;this._issuesExpanded=!1;this._dismissedIssues="";this._highlight=null;this._fitToken=0;this._toast=null;this._bannerHeight=0;this._localize=I1("en");this._language="en";this._visibility={visible:new Set,context:new Set};this._onKeyDown=C=>{C.key==="Escape"&&this._selected&&(this._selected=null)};let C=j5();this._toggles={...l5,...C.toggles},this._view=C.view??"topology",this._sidebarOpen=C.sidebar??!0,this._network=C.network??null}connectedCallback(){super.connectedCallback(),this._timer=window.setInterval(()=>{document.visibilityState==="visible"&&!this._loading&&this._load(!1,!0)},q5),window.addEventListener("keydown",this._onKeyDown)}disconnectedCallback(){super.disconnectedCallback(),window.clearInterval(this._timer),window.removeEventListener("keydown",this._onKeyDown)}willUpdate(C){if(C.has("hass")&&this.hass){this.dark=!!this.hass.themes?.darkMode;let H=this.hass.locale?.language??this.hass.language??"en";(H!==this._language||!C.get("hass"))&&(this._language=H,this._localize=I1(H)),!C.get("hass")&&!this._topology&&(this.narrow&&(this._sidebarOpen=!1),this._load(!1))}(C.has("_topology")||C.has("_filters")||C.has("_toggles")||C.has("_view")||C.has("_network"))&&this._topology&&(this._visibility=d5(this._topology,this._filters,this._toggles,this._view,this._network),(C.has("_topology")||C.has("_network"))&&(this._counts=n5(this._topology,this._network)))}updated(){let C=this.shadowRoot?.querySelector(".issues"),H=C?C.offsetHeight+12:0;Math.abs(H-this._bannerHeight)>2&&(this._bannerHeight=H)}_save(){let C={toggles:this._toggles,view:this._view,sidebar:this._sidebarOpen,network:this._network};try{localStorage.setItem(v5,JSON.stringify(C))}catch{}}async _load(C,H=!1){if(this.hass){this._loading=!H,this._deepScan=C;try{let L=await this.hass.callWS({type:"net_visualizer/topology",deep:C}),e=!this._topology;this._topology=L,(!this._network||!L.networks.some(M=>M.id===this._network))&&(this._network=W1(L)[0]??null),this._error=null,e&&this._fitToken++,this._selected&&!L.nodes.some(M=>M.id===this._selected)&&(this._selected=null)}catch(L){this._error=L?.message??String(L)}finally{this._loading=!1,this._deepScan=!1}}}async _zigbeeScan(){try{await this.hass.callWS({type:"zha/topology/update"}),this._showToast(this._localize("zigbee_scan_started"))}catch(C){this._showToast(C?.message??String(C))}}_showToast(C){this._toast=C,window.clearTimeout(this._toastTimer),this._toastTimer=window.setTimeout(()=>this._toast=null,5e3)}_setNetwork(C){C!==this._network&&(this._network=C,this._selected=null,this._highlight=null,this._fitToken++,this._save())}_showNetworkOf(C){let H=this._topology?.nodes.find(L=>L.id===C)?.network;H&&H!==this._network&&this._setNetwork(H)}_select(C,H=!1){C&&this._showNetworkOf(C),this._selected=C,this._highlight=null,C&&H&&(this._visibility.visible.has(C)||(this._filters=S1(),this._toggles={...this._toggles,endDevices:!0},this._view="topology"),this.updateComplete.then(()=>this._graph?.centerOn(C)))}_toggleMenu(){this.dispatchEvent(new Event("hass-toggle-menu",{bubbles:!0,composed:!0}))}render(){let C=this._localize,H=this._topology,L=H?.nodes.find(p=>p.id===this._selected),e=!!customElements.get("ha-menu-button"),M=this._highlight??(this._toggles.spotlight&&this._selected&&H?p5(H,this._selected):null),t=H&&H.nodes.length<=1,i=H&&!t&&this._visibility.visible.size<=1,m=!!H?.issues.length&&this._issueSignature(H.issues)!==this._dismissedIssues;return d`
      <div class="header">
        ${e?d`<ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>`:this.narrow?this._iconButton(_2,"Menu",this._toggleMenu):a}
        ${this._iconButton(h2,C("toggle_sidebar"),()=>{this._sidebarOpen=!this._sidebarOpen,this._save()})}
        <div class="main-title">${this.panel?.title??C("title")}</div>
        ${H?.networks.length?this._renderNetworkSelect(H):a}
        <div class="spacer"></div>
        ${H&&!this.narrow?d`<span class="updated">${C("updated",{time:new Date(H.generated_at*1e3).toLocaleTimeString(this._language)})}</span>`:a}
        ${H?.sources?.zha?.available&&this._network?.startsWith("zigbee:")?this._iconButton(x1,C("zigbee_scan_help"),this._zigbeeScan):a}
        ${H?.sources?.otbr?.available&&this._network?.startsWith("threadnet:")?this._iconButton($2,C("deep_scan_help"),()=>this._load(!0),this._deepScan):a}
        ${this._iconButton(v1,C("refresh"),()=>this._load(!1),this._loading&&!this._deepScan)}
      </div>
      ${this._loading?d`<div class="progress"></div>`:a}
      <div class="content">
        ${this._sidebarOpen?d`<aside class="sidebar">
              <nv-sidebar
                .topology=${H}
                .counts=${this._counts}
                .filters=${this._filters}
                .toggles=${this._toggles}
                .localize=${C}
                .view=${this._view}
                @filters-changed=${p=>this._filters=p.detail}
                @filters-cleared=${()=>{this._filters=S1(),this._highlight=null}}
                @toggles-changed=${p=>{this._toggles=p.detail,this._save()}}
                @view-changed=${p=>{this._view=p.detail,this._save()}}
              ></nv-sidebar>
            </aside>`:a}
        <main class="canvas">
          ${H?this._renderIssues(H.issues):a}
          ${this._error?d`<div class="state error">${C("load_error",{error:this._error})}</div>`:a}
          ${!H&&!this._error?d`<div class="state">${C("loading")}</div>`:a}
          ${t?d`<div class="state">${C("no_devices")}</div>`:a}
          ${i?d`<div class="state">${C("no_matches")}</div>`:a}
          ${H&&!t?d`<nv-graph
                .topology=${H}
                .visible=${this._visibility.visible}
                .context=${this._visibility.context}
                .spotlight=${M}
                .toggles=${this._toggles}
                .localize=${C}
                .view=${this._view}
                .selected=${this._selected}
                .fitToken=${this._fitToken}
                .topInset=${m?this._bannerHeight+12:0}
                @node-selected=${p=>this._select(p.detail.id)}
              ></nv-graph>`:a}
        </main>
        ${L&&H?d`<aside class="details">
              <nv-details
                .hass=${this.hass}
                .node=${L}
                .topology=${H}
                .localize=${C}
                .language=${this._language}
                @close-details=${()=>this._selected=null}
                @select-node=${p=>this._select(p.detail.id,!0)}
                @refresh-requested=${()=>this._load(!1,!0)}
              ></nv-details>
            </aside>`:a}
      </div>
      ${this._toast?d`<div class="toast" role="status">${this._toast}</div>`:a}
    `}_networkLabel(C){let H=this._localize;return C.protocol==="thread"?`${H("protocol_thread")} \xB7 ${C.name}`:H(`protocol_${C.protocol}`)}_renderNetworkSelect(C){let H=new Map;for(let t of C.nodes)!t.virtual&&t.network&&H.set(t.network,(H.get(t.network)??0)+1);let L=W1(C),e=[...C.networks].sort((t,i)=>L.indexOf(t.id)-L.indexOf(i.id)),M=e.find(t=>t.id===this._network);return d`<label class="network-select" style="--dot:${R[M?.protocol??"hub"]}">
      <span class="dot"></span>
      <select
        aria-label=${this._localize("section_networks")}
        @change=${t=>this._setNetwork(t.target.value)}
      >
        ${e.map(t=>d`<option value=${t.id} ?selected=${t.id===this._network}>
            ${this._networkLabel(t)} (${H.get(t.id)??0})
          </option>`)}
      </select>
    </label>`}_iconButton(C,H,L,e=!1){return d`<button class="header-button ${e?"spin":""}" title=${H} aria-label=${H}
      @click=${L}>
      <svg viewBox="0 0 24 24"><path d=${C}></path></svg>
    </button>`}_issueText(C){let H={...C.params};return H.protocol&&(H.protocol=this._localize(`protocol_${H.protocol}`)),this._localize(`issue_${C.key}`,H)}_issueSignature(C){return C.map(H=>`${H.key}:${H.params.count}`).join("|")}_renderIssues(C){let H=this._issueSignature(C);if(!C.length||H===this._dismissedIssues)return a;let L=this._localize,e=t=>t.severity==="error"?A2:t.severity==="warning"?a2:b2,M=this._issuesExpanded?C:C.slice(0,1);return d`<div class="issues ${C[0].severity}">
      <ul>
        ${M.map(t=>d`<li class=${t.severity}>
            <svg viewBox="0 0 24 24"><path d=${e(t)}></path></svg>
            <span class="issue-text">${this._issueText(t)}</span>
            ${t.node_ids.length?d`<button class="text-button" @click=${()=>{this._selected=null,this._showNetworkOf(t.node_ids[0]),this._highlight=new Set(t.node_ids),this._toggles={...this._toggles,endDevices:!0},t.node_ids.length===1&&this._select(t.node_ids[0],!0)}}>${L("issue_show")}</button>`:a}
          </li>`)}
      </ul>
      <div class="issue-actions">
        ${C.length>1?d`<button class="text-button" @click=${()=>this._issuesExpanded=!this._issuesExpanded}>
              ${this._issuesExpanded?"\u2013":L("issue_more",{count:C.length-1})}</button>`:a}
        <button class="close" title=${L("issue_dismiss")} aria-label=${L("issue_dismiss")}
          @click=${()=>{this._dismissedIssues=H,this._highlight=null}}>
          <svg viewBox="0 0 24 24"><path d=${p1}></path></svg>
        </button>
      </div>
    </div>`}};u.styles=P`
    :host {
      /* ha-panel-custom pads for the safe areas but gives the panel no
         height, so size against the viewport instead of the parent. */
      display: flex;
      flex-direction: column;
      position: relative;
      height: 100vh;
      height: calc(100dvh - var(--safe-area-inset-top, 0px) - var(--safe-area-inset-bottom, 0px));
      overflow: hidden;
      color-scheme: light;
      background: var(--primary-background-color);
      color: var(--primary-text-color);
      font-family: var(--ha-font-family-body, Roboto, sans-serif);
      --nv-zigbee-color: #ab47bc;
      --nv-thread-color: #00acc1;
      --nv-ip-color: #5c6bc0;
      --nv-matter-color: #37474f;
      --nv-good-color: var(--success-color, #43a047);
      --nv-fair-color: var(--warning-color, #ffa600);
      --nv-poor-color: var(--error-color, #db4437);
      --nv-unknown-color: var(--disabled-text-color, #9e9e9e);
      --nv-edge-color: color-mix(in srgb, var(--secondary-text-color, #727272) 55%, transparent);
    }
    svg {
      width: 24px;
      height: 24px;
      fill: currentColor;
      flex: none;
    }
    .header {
      flex: none;
      display: flex;
      align-items: center;
      gap: 4px;
      height: var(--header-height, 56px);
      padding: 0 8px;
      box-sizing: border-box;
      background: var(--app-header-background-color, var(--primary-color));
      color: var(--app-header-text-color, var(--text-primary-color, #fff));
      border-bottom: var(--app-header-border-bottom, none);
    }
    .spacer {
      flex: 1;
    }
    .network-select {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-left: 16px;
      padding: 0 4px 0 12px;
      height: 36px;
      border-radius: 18px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color, transparent);
      color: var(--primary-text-color);
      min-width: 0;
    }
    .network-select .dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--dot);
      flex: none;
    }
    .network-select select {
      min-width: 0;
      text-overflow: ellipsis;
      border: none;
      background: none;
      font: inherit;
      font-size: 14px;
      color: inherit;
      padding: 0 4px;
      cursor: pointer;
      max-width: 260px;
      outline: none;
    }
    .main-title {
      flex: none;
      margin-left: 8px;
      font-size: 20px;
      font-weight: 400;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .updated {
      font-size: 13px;
      opacity: 0.8;
      margin-right: 8px;
      white-space: nowrap;
    }
    .header-button {
      width: 40px;
      height: 40px;
      border: none;
      border-radius: 50%;
      background: none;
      color: inherit;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .header-button:hover {
      background: rgba(127, 127, 127, 0.15);
    }
    .header-button.spin svg {
      animation: spin 1s linear infinite;
    }
    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
    .progress {
      position: absolute;
      left: 0;
      right: 0;
      height: 3px;
      z-index: 3;
      background: linear-gradient(90deg, transparent, var(--primary-color), transparent);
      background-size: 200% 100%;
      animation: slide 1.2s linear infinite;
    }
    @keyframes slide {
      from {
        background-position: 200% 0;
      }
      to {
        background-position: -200% 0;
      }
    }
    .content {
      position: relative;
      display: flex;
      flex: 1 1 auto;
      min-height: 0;
    }
    .sidebar {
      width: 300px;
      flex: none;
      overflow-y: auto;
      background: var(--card-background-color, #fff);
      border-right: 1px solid var(--divider-color);
    }
    .canvas {
      position: relative;
      flex: 1;
      min-width: 0;
      overflow: hidden;
    }
    .details {
      width: 400px;
      flex: none;
      border-left: 1px solid var(--divider-color);
      overflow: hidden;
    }
    :host([dark]) {
      color-scheme: dark;
    }
    :host([narrow]) .main-title,
    :host([narrow]) .updated {
      display: none;
    }
    :host([narrow]) .network-select {
      margin-left: 4px;
      flex: 1 1 0;
      min-width: 0;
    }
    :host([narrow]) .spacer {
      display: none;
    }
    :host([narrow]) .network-select select {
      width: 100%;
      max-width: none;
    }
    :host([narrow]) .issues {
      flex-direction: column;
      align-items: stretch;
      padding: 6px 6px 6px 12px;
    }
    :host([narrow]) .issues li {
      flex-wrap: wrap;
      font-size: 13px;
    }
    :host([narrow]) .issue-actions {
      justify-content: flex-end;
    }
    :host([narrow]) .sidebar,
    :host([narrow]) .details {
      position: absolute;
      top: 0;
      bottom: 0;
      z-index: 4;
      box-shadow: 0 0 16px rgba(0, 0, 0, 0.25);
    }
    :host([narrow]) .sidebar {
      left: 0;
      width: min(320px, 90vw);
    }
    :host([narrow]) .details {
      right: 0;
      left: 0;
      width: auto;
    }
    .state {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      color: var(--secondary-text-color);
      text-align: center;
      padding: 16px;
      z-index: 1;
    }
    .state.error {
      color: var(--error-color);
    }
    .issues {
      position: absolute;
      top: 12px;
      left: 12px;
      right: 12px;
      z-index: 2;
      display: flex;
      align-items: flex-start;
      gap: 8px;
      padding: 8px 8px 8px 16px;
      border-radius: 12px;
      background: var(--card-background-color, #fff);
      border: 1px solid var(--divider-color);
      box-shadow: var(--ha-card-box-shadow, 0 2px 6px rgba(0, 0, 0, 0.12));
    }
    .issues ul {
      flex: 1;
      list-style: none;
      margin: 0;
      padding: 0;
    }
    .issues li {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 4px 0;
      font-size: 14px;
    }
    .issues li.error svg {
      color: var(--error-color, #db4437);
    }
    .issues li.warning svg {
      color: var(--warning-color, #ffa600);
    }
    .issues li.info svg {
      color: var(--info-color, #039be5);
    }
    .issue-text {
      flex: 1;
    }
    .issue-actions {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .text-button {
      border: none;
      background: none;
      color: var(--primary-color);
      font: inherit;
      font-size: 14px;
      cursor: pointer;
      white-space: nowrap;
      padding: 4px 8px;
    }
    .close {
      width: 32px;
      height: 32px;
      border: none;
      background: none;
      color: var(--secondary-text-color);
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .close svg {
      width: 20px;
      height: 20px;
    }
    nv-graph {
      position: absolute;
      inset: 0;
    }
    .toast {
      position: fixed;
      bottom: 24px;
      left: 50%;
      transform: translateX(-50%);
      background: var(--primary-text-color);
      color: var(--primary-background-color);
      padding: 12px 20px;
      border-radius: 8px;
      font-size: 14px;
      z-index: 10;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
    }
    button:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }
  `,n([s({attribute:!1})],u.prototype,"hass",2),n([s({type:Boolean,reflect:!0})],u.prototype,"narrow",2),n([s({type:Boolean,reflect:!0})],u.prototype,"dark",2),n([s({attribute:!1})],u.prototype,"panel",2),n([s({attribute:!1})],u.prototype,"route",2),n([x()],u.prototype,"_topology",2),n([x()],u.prototype,"_loading",2),n([x()],u.prototype,"_deepScan",2),n([x()],u.prototype,"_error",2),n([x()],u.prototype,"_filters",2),n([x()],u.prototype,"_toggles",2),n([x()],u.prototype,"_view",2),n([x()],u.prototype,"_network",2),n([x()],u.prototype,"_selected",2),n([x()],u.prototype,"_sidebarOpen",2),n([x()],u.prototype,"_issuesExpanded",2),n([x()],u.prototype,"_dismissedIssues",2),n([x()],u.prototype,"_highlight",2),n([x()],u.prototype,"_fitToken",2),n([x()],u.prototype,"_toast",2),n([x()],u.prototype,"_bannerHeight",2),n([A1("nv-graph")],u.prototype,"_graph",2),u=n([E("net-visualizer-panel")],u);export{u as NetVisualizerPanel};
