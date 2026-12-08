const PAGE_STYLE = `
<style>
.fluxo-ia-page{--fia-bg:#0b1220;--fia-panel:#142337;--fia-panel-2:#192b41;--fia-border:#2b4058;--fia-text:#e8eff6;--fia-muted:#a6b7c8;--fia-teal:#24c7a7;--fia-blue:#418cff;color:var(--fia-text);background:radial-gradient(ellipse at 82% 0%,#153348 0,transparent 36%),var(--fia-bg);border-radius:22px;padding:clamp(18px,3vw,34px);min-height:calc(100vh - 140px)}
.fia-head{display:flex;justify-content:space-between;gap:24px;align-items:flex-start;margin-bottom:24px}.fia-eyebrow{color:var(--fia-teal);font-size:.78rem;font-weight:800;letter-spacing:.14em;text-transform:uppercase}.fia-head h1{margin:.4rem 0;color:var(--fia-text);font-size:clamp(1.8rem,3vw,2.55rem)}.fia-head p{max-width:720px;color:var(--fia-muted);line-height:1.55;margin:0}.fia-preview-tag{white-space:nowrap;border:1px solid #27695f;color:#8be8d7;background:#12312f;padding:9px 13px;border-radius:999px;font-size:.8rem;font-weight:700}
.fia-steps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:22px 0}.fia-step{background:var(--fia-panel);border:1px solid var(--fia-border);border-radius:13px;padding:12px 14px;color:var(--fia-muted);font-size:.86rem}.fia-step strong{display:block;color:var(--fia-text);font-size:.92rem;margin-bottom:3px}.fia-step.is-current{border-color:var(--fia-teal);box-shadow:inset 0 0 0 1px #24c7a722}.fia-step.is-future{opacity:.62}
.fia-card{background:linear-gradient(145deg,var(--fia-panel),#101d2d);border:1px solid var(--fia-border);border-radius:18px;padding:20px;margin:16px 0;box-shadow:0 14px 32px #03091433}.fia-card h2{margin:0 0 6px;font-size:1.12rem;color:var(--fia-text)}.fia-card-intro{margin:0 0 16px;color:var(--fia-muted);font-size:.9rem;line-height:1.5}.fia-search-grid{display:grid;grid-template-columns:minmax(220px,1fr) minmax(190px,.65fr);gap:14px;align-items:end}.fia-field label{display:block;font-size:.82rem;color:#c6d3df;font-weight:700;margin-bottom:7px}.fia-field input,.fia-field select{width:100%;min-height:44px;border-radius:10px;border:1px solid #3b526b;background:#101c2a;color:var(--fia-text);padding:10px 12px;font:inherit}.fia-field input:focus,.fia-field select:focus{outline:2px solid #24c7a777;border-color:var(--fia-teal)}.fia-help{color:var(--fia-muted);font-size:.78rem;margin:6px 0 0}.fia-search-results{display:grid;gap:7px;margin-top:10px}.fia-result{border:1px solid #334b63;background:#17283a;color:var(--fia-text);border-radius:10px;text-align:left;padding:11px 13px;cursor:pointer}.fia-result:hover,.fia-result:focus-visible{border-color:var(--fia-teal);background:#1a3442}.fia-result small{display:block;color:var(--fia-muted);margin-top:3px}.fia-feedback{min-height:1.4em;color:#aebdcb;font-size:.86rem;margin:9px 0 0}.fia-feedback[data-kind=error]{color:#ffaaa5}.fia-feedback[data-kind=success]{color:#91e2ce}
.fia-arches{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.fia-arch{border:1px solid #2c4157;background:#101c2b;border-radius:14px;padding:14px;min-width:0}.fia-arch-title{display:flex;justify-content:space-between;gap:10px;align-items:center;margin-bottom:10px}.fia-arch-title h3{margin:0;font-size:1rem}.fia-arch-title span{font-size:.73rem;color:var(--fia-muted);text-transform:uppercase;letter-spacing:.08em}.fia-arch select,.fia-arch input[type=file]{width:100%;color:var(--fia-text);background:#17283a;border:1px solid #3a5068;border-radius:9px;padding:9px;font:inherit;font-size:.83rem}.fia-arch input[type=file]{margin-top:8px}.fia-canvas-wrap{margin-top:12px;position:relative;background:radial-gradient(ellipse at 50% 44%,#20364c,#09111c 78%);border:1px solid #283b50;border-radius:12px;overflow:hidden;min-height:270px}.fia-canvas-wrap canvas{display:block;width:100%;height:270px;touch-action:none}.fia-canvas-placeholder{position:absolute;inset:0;display:grid;place-items:center;text-align:center;color:#91a4b8;padding:24px;font-size:.9rem;pointer-events:none}.fia-canvas-placeholder[hidden]{display:none}.fia-model-meta{color:#9fb2c6;font-size:.77rem;margin:8px 2px 0;min-height:1.2em}.fia-viewer-controls{display:flex;gap:8px;align-items:center;margin-top:9px}.fia-small-btn{border:1px solid #3b526a;background:#1a2b40;color:var(--fia-text);border-radius:8px;padding:7px 10px;cursor:pointer}.fia-small-btn:disabled{opacity:.45;cursor:not-allowed}
.fia-teeth-grid{display:grid;gap:13px}.fia-tooth-arch{display:grid;grid-template-columns:repeat(16,minmax(34px,1fr));gap:6px}.fia-tooth{min-height:42px;border-radius:9px;border:1px solid #3a5068;background:#16263a;color:#d9e4ef;font-weight:750;font-size:.8rem;cursor:pointer}.fia-tooth[data-state=present]{background:#123d3a;border-color:#25b99d;color:#a4f1df}.fia-tooth[data-state=unseen]{background:#452c36;border-color:#c36b7a;color:#ffd0d5}.fia-tooth[data-state=uncertain]{background:#453b22;border-color:#b99748;color:#ffebae}.fia-tooth:focus-visible{outline:2px solid #fff;outline-offset:2px}.fia-tooth-legend{display:flex;flex-wrap:wrap;gap:12px;color:var(--fia-muted);font-size:.78rem}.fia-legend-dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:5px;background:#556a80}.fia-legend-dot.present{background:#25b99d}.fia-legend-dot.unseen{background:#c36b7a}.fia-legend-dot.uncertain{background:#b99748}
.fia-notice{border:1px solid #80692f;background:#2f2a1d;color:#f3e2ac;border-radius:12px;padding:13px 15px;font-size:.86rem;line-height:1.5}.fia-submit-row{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-top:16px}.fia-submit-row p{margin:0;color:var(--fia-muted);font-size:.82rem;line-height:1.45}.fia-submit{border:0;border-radius:10px;background:#23695f;color:#d5f1ea;font:inherit;font-weight:750;padding:12px 17px;opacity:.58;cursor:not-allowed;white-space:nowrap}.fia-status-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:16px}.fia-status{border:1px solid var(--fia-border);border-radius:11px;padding:12px;background:#101c2a}.fia-status strong{display:block;color:var(--fia-text);font-size:.83rem;margin-bottom:4px}.fia-status span{color:var(--fia-muted);font-size:.78rem;line-height:1.4}
@media(max-width:850px){.fia-steps{grid-template-columns:repeat(2,minmax(0,1fr))}.fia-arches{grid-template-columns:1fr}.fia-search-grid{grid-template-columns:1fr}.fia-tooth-arch{grid-template-columns:repeat(8,minmax(34px,1fr))}.fia-head{display:block}.fia-preview-tag{display:inline-block;margin-top:14px}.fia-submit-row{align-items:stretch;flex-direction:column}.fia-submit{width:100%}.fia-status-grid{grid-template-columns:1fr}}
</style>`;

const PAGE_SCRIPT = `<script>
(() => {
  const search = document.getElementById('fia-patient-search');
  const results = document.getElementById('fia-patient-results');
  const feedback = document.getElementById('fia-feedback');
  const selected = document.getElementById('fia-selected-patient');
  const files = { superior: [], inferior: [] };
  let activeWork = null;
  let debounce = 0;

  const say = (message, kind = '') => { feedback.textContent = message; feedback.dataset.kind = kind; };
  const htmlSafe = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  search.addEventListener('input', () => {
    clearTimeout(debounce);
    const q = search.value.trim();
    if (q.length < 2) { results.replaceChildren(); say('Digite pelo menos 2 caracteres para buscar um cadastro existente.'); return; }
    debounce = setTimeout(() => findPatients(q), 240);
  });

  async function findPatients(q) {
    say('Buscando nos trabalhos que sua conta pode acessar…');
    try {
      const response = await fetch('/api/digital/fluxo-ia/pacientes?q=' + encodeURIComponent(q), {credentials:'same-origin',headers:{'Accept':'application/json'}});
      const data = await response.json();
      if (!response.ok) throw new Error(data.mensagem || 'Não foi possível buscar os cadastros.');
      results.replaceChildren();
      if (!data.itens?.length) { say('Nenhum cadastro encontrado para essa busca.'); return; }
      for (const item of data.itens) {
        const button = document.createElement('button');
        button.type = 'button'; button.className = 'fia-result';
        button.innerHTML = '<strong>' + htmlSafe(item.paciente) + '</strong><small>' + htmlSafe(item.codigo) + (item.municipio ? ' · ' + htmlSafe(item.municipio) : '') + '</small>';
        button.addEventListener('click', () => choosePatient(item));
        results.append(button);
      }
      say(data.itens.length + ' resultado(s). Selecione o trabalho correto.');
    } catch (error) { results.replaceChildren(); say(error.message || 'Falha na busca. Tente novamente.', 'error'); }
  }

  async function choosePatient(item) {
    activeWork = item;
    results.replaceChildren();
    search.value = item.paciente + ' · ' + item.codigo;
    selected.textContent = 'Carregando arquivos STL do trabalho selecionado…';
    say('Carregando os arquivos STL disponíveis…');
    try {
      const response = await fetch('/api/digital/fluxo-ia/trabalhos/' + encodeURIComponent(item.id), {credentials:'same-origin',headers:{'Accept':'application/json'}});
      const data = await response.json();
      if (!response.ok) throw new Error(data.mensagem || 'Não foi possível carregar este trabalho.');
      activeWork = data.trabalho;
      files.superior = (data.arquivos || []).filter(f => ['SUPERIOR','AMBAS'].includes(f.arcada));
      files.inferior = (data.arquivos || []).filter(f => ['INFERIOR','AMBAS'].includes(f.arcada));
      selected.textContent = data.trabalho.paciente + ' · ' + data.trabalho.codigo + (data.trabalho.municipio ? ' · ' + data.trabalho.municipio : '');
      fillFileSelect('superior'); fillFileSelect('inferior');
      say(data.arquivos?.length ? data.arquivos.length + ' STL ativo(s) encontrado(s). Escolha uma malha por arcada.' : 'Cadastro encontrado. Ainda não há STL ativo vinculado a este trabalho.', data.arquivos?.length ? 'success' : '');
    } catch (error) { selected.textContent = 'Nenhum trabalho selecionado'; say(error.message || 'Falha ao carregar os arquivos.', 'error'); }
  }

  function fillFileSelect(side) {
    const select = document.getElementById('fia-' + side + '-file');
    const options = files[side];
    select.replaceChildren(new Option(options.length ? 'Escolha um STL vinculado…' : 'Nenhum STL vinculado a esta arcada', ''));
    for (const file of options) select.add(new Option((file.nome_exibicao || file.nome_original) + ' · v' + file.versao, String(file.id)));
  }

  document.querySelectorAll('[data-load-remote]').forEach(button => button.addEventListener('click', () => {
    const side = button.dataset.loadRemote;
    const id = document.getElementById('fia-' + side + '-file').value;
    const file = files[side].find(item => String(item.id) === id);
    if (!file) { say('Selecione um STL vinculado antes de abrir.', 'error'); return; }
    loadRemote(side, file, button);
  }));

  document.querySelectorAll('[data-local-file]').forEach(input => input.addEventListener('change', async () => {
    const side = input.dataset.localFile, file = input.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.stl')) { say('Escolha um arquivo STL.', 'error'); input.value=''; return; }
    if (file.size > 100000000) { say('O arquivo excede o limite de 100 MB para visualização.', 'error'); input.value=''; return; }
    await showModel(side, await file.arrayBuffer(), file.name);
  }));

  async function loadRemote(side, file, button) {
    button.disabled = true;
    say('Carregando ' + (file.nome_exibicao || file.nome_original) + '…');
    try {
      const response = await fetch('/stl/' + encodeURIComponent(file.id) + '/download', {credentials:'same-origin'});
      if (!response.ok) throw new Error('O arquivo não está disponível para visualização.');
      await showModel(side, await response.arrayBuffer(), file.nome_exibicao || file.nome_original);
    } catch (error) { say(error.message || 'Falha ao abrir a malha.', 'error'); }
    finally { button.disabled = false; }
  }

  async function showModel(side, buffer, name) {
    const canvas = document.getElementById('fia-' + side + '-canvas');
    const placeholder = document.getElementById('fia-' + side + '-placeholder');
    const meta = document.getElementById('fia-' + side + '-meta');
    canvas._fiaView?.dispose?.(); canvas._fiaView = null;
    try {
      const mesh = parseStl(buffer);
      const view = createViewer(canvas, mesh);
      canvas._fiaView = view;
      placeholder.hidden = true;
      const d = mesh.dimensions.map(n => n.toFixed(2)).join(' × ');
      meta.textContent = name + ' · ' + mesh.triangles + ' triângulos · dimensões do arquivo: ' + d + ' unidades STL';
      say(name + ' aberto no visualizador.', 'success');
    } catch (error) { placeholder.hidden = false; meta.textContent=''; say(error.message || 'Não foi possível interpretar esta malha STL.', 'error'); }
  }

  function parseStl(buffer) {
    const bytes = new Uint8Array(buffer), view = new DataView(buffer), positions = [];
    let normals = [];
    if (bytes.length >= 84) {
      const count = view.getUint32(80, true);
      if (count > 0 && 84 + count * 50 === bytes.length) {
        for (let i=0, offset=84; i<count; i++, offset+=50) {
          const normal=[view.getFloat32(offset,true),view.getFloat32(offset+4,true),view.getFloat32(offset+8,true)];
          for (let v=0;v<3;v++) positions.push(view.getFloat32(offset+12+v*12,true),view.getFloat32(offset+16+v*12,true),view.getFloat32(offset+20+v*12,true));
          normals.push(...normal,...normal,...normal);
        }
      }
    }
    if (!positions.length) {
      const text = new TextDecoder().decode(bytes);
      const re = /vertex\s+([-+\d.eE]+)\s+([-+\d.eE]+)\s+([-+\d.eE]+)/gi;
      let match; while ((match = re.exec(text))) positions.push(Number(match[1]),Number(match[2]),Number(match[3]));
      if (!positions.length || positions.length % 9 !== 0) throw new Error('Arquivo STL vazio ou inválido.');
      for (let i=0;i<positions.length;i+=9) { const n=faceNormal(positions,i); normals.push(...n,...n,...n); }
    }
    if (!positions.length || positions.length % 9 !== 0 || positions.some(n => !Number.isFinite(n))) throw new Error('Arquivo STL vazio ou inválido.');
    const min=[Infinity,Infinity,Infinity], max=[-Infinity,-Infinity,-Infinity];
    for (let i=0;i<positions.length;i+=3) for (let a=0;a<3;a++){min[a]=Math.min(min[a],positions[i+a]);max[a]=Math.max(max[a],positions[i+a]);}
    const center=min.map((v,i)=>(v+max[i])/2), dimensions=min.map((v,i)=>max[i]-v), span=Math.max(...dimensions);
    if (!(span>0)) throw new Error('A malha não tem dimensões para exibir.');
    const scale=1.45/span;
    for (let i=0;i<positions.length;i+=3) for (let a=0;a<3;a++) positions[i+a]=(positions[i+a]-center[a])*scale;
    if (normals.length !== positions.length) { normals=[]; for(let i=0;i<positions.length;i+=9){const n=faceNormal(positions,i);normals.push(...n,...n,...n);} }
    else { for(let i=0;i<normals.length;i+=3){ const x=normals[i],y=normals[i+1],z=normals[i+2],l=Math.hypot(x,y,z)||1; normals[i]=x/l;normals[i+1]=y/l;normals[i+2]=z/l; } }
    return {positions:new Float32Array(positions),normals:new Float32Array(normals),triangles:positions.length/9,dimensions};
  }

  function faceNormal(p,i){const ax=p[i+3]-p[i],ay=p[i+4]-p[i+1],az=p[i+5]-p[i+2],bx=p[i+6]-p[i],by=p[i+7]-p[i+1],bz=p[i+8]-p[i+2];let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;const l=Math.hypot(x,y,z)||1;return [x/l,y/l,z/l];}

  function createViewer(canvas, mesh) {
    const gl=canvas.getContext('webgl',{antialias:true,alpha:true});
    if(!gl) throw new Error('Este navegador não disponibilizou WebGL para o visualizador.');
    const vs='attribute vec3 aPosition;attribute vec3 aNormal;uniform float uYaw;uniform float uPitch;uniform float uDistance;uniform float uAspect;varying vec3 vNormal;void main(){float cy=cos(uYaw),sy=sin(uYaw),cx=cos(uPitch),sx=sin(uPitch);vec3 p=vec3(cy*aPosition.x+sy*aPosition.z,aPosition.y,-sy*aPosition.x+cy*aPosition.z);p=vec3(p.x,cx*p.y-sx*p.z,sx*p.y+cx*p.z);vec3 n=vec3(cy*aNormal.x+sy*aNormal.z,aNormal.y,-sy*aNormal.x+cy*aNormal.z);n=vec3(n.x,cx*n.y-sx*n.z,sx*n.y+cx*n.z);float z=p.z-uDistance;float near=.1,far=12.;float f=1.65;gl_Position=vec4(p.x*f/uAspect,p.y*f,((far+near)/(near-far))*z+(2.*far*near)/(near-far),-z);vNormal=normalize(n);}';
    const fs='precision mediump float;varying vec3 vNormal;void main(){vec3 n=normalize(vNormal);float l=max(dot(n,normalize(vec3(-.35,.65,.7))),0.);float shade=.42+.58*l;gl_FragColor=vec4(vec3(.17,.78,.68)*shade+vec3(.25,.28,.35)*.24,1.);}';
    const compile=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error('Falha ao iniciar o renderizador 3D.');return s;};
    const program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vs));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error('Falha ao preparar o visualizador 3D.');gl.useProgram(program);
    const buffer=(name,data)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0);return b;};
    const positionBuffer=buffer('aPosition',mesh.positions),normalBuffer=buffer('aNormal',mesh.normals);
    const yawLoc=gl.getUniformLocation(program,'uYaw'),pitchLoc=gl.getUniformLocation(program,'uPitch'),distLoc=gl.getUniformLocation(program,'uDistance'),aspectLoc=gl.getUniformLocation(program,'uAspect');
    let yaw=.55,pitch=.34,distance=2.55,drag=null,disposed=false;
    const draw=()=>{if(disposed)return;const rect=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2),w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}gl.viewport(0,0,w,h);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(yawLoc,yaw);gl.uniform1f(pitchLoc,pitch);gl.uniform1f(distLoc,distance);gl.uniform1f(aspectLoc,w/h);gl.drawArrays(gl.TRIANGLES,0,mesh.positions.length/3);};
    const down=e=>{drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture?.(e.pointerId);};
    const move=e=>{if(!drag)return;yaw+=(e.clientX-drag.x)*.009;pitch=Math.max(-1.45,Math.min(1.45,pitch+(e.clientY-drag.y)*.009));drag={x:e.clientX,y:e.clientY};draw();};
    const up=()=>{drag=null;};
    const wheel=e=>{e.preventDefault();distance=Math.max(1.35,Math.min(5,distance+Math.sign(e.deltaY)*.14));draw();};
    const reset=()=>{yaw=.55;pitch=.34;distance=2.55;draw();};
    canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('wheel',wheel,{passive:false});
    const resetButton=document.querySelector('[data-reset-view="'+canvas.id+'"]');resetButton?.addEventListener('click',reset);
    const resize=new ResizeObserver(draw);resize.observe(canvas);draw();
    return {dispose(){disposed=true;resize.disconnect();canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',up);canvas.removeEventListener('wheel',wheel);resetButton?.removeEventListener('click',reset);gl.deleteBuffer(positionBuffer);gl.deleteBuffer(normalBuffer);gl.deleteProgram(program);}};
  }

  const teeth = {upper:['18','17','16','15','14','13','12','11','21','22','23','24','25','26','27','28'],lower:['48','47','46','45','44','43','42','41','31','32','33','34','35','36','37','38']};
  document.querySelectorAll('[data-tooth]').forEach(button=>button.addEventListener('click',()=>{
    const order=['pending','present','unseen','uncertain'],labels={pending:'Sem conferência',present:'Observado na malha',unseen:'Não visível na malha',uncertain:'Dúvida'};
    const next=order[(order.indexOf(button.dataset.state)+1)%order.length];button.dataset.state=next;button.setAttribute('aria-pressed',String(next!=='pending'));button.title=labels[next];button.setAttribute('aria-label','Dente '+button.dataset.tooth+': '+labels[next]);
  }));

  document.querySelectorAll('[data-reset-all]').forEach(button=>button.addEventListener('click',()=>{
    document.querySelectorAll('[data-tooth]').forEach(tooth=>{tooth.dataset.state='pending';tooth.setAttribute('aria-pressed','false');tooth.title='Sem conferência';tooth.setAttribute('aria-label','Dente '+tooth.dataset.tooth+': sem conferência');});
  }));
})();
</script>`;

function renderToothButtons(arch, teeth) {
  return `<div class="fia-tooth-arch" role="group" aria-label="Conferência FDI da arcada ${arch}">${teeth.map((tooth) => `<button type="button" class="fia-tooth" data-tooth="${tooth}" data-state="pending" aria-pressed="false" aria-label="Dente ${tooth}: sem conferência" title="Sem conferência">${tooth}</button>`).join("")}</div>`;
}

function renderArch(side, label, code) {
  return `<article class="fia-arch"><div class="fia-arch-title"><h3>${label}</h3><span>${code}</span></div><label class="fia-field" for="fia-${side}-file"><span class="fia-help">STL já vinculado ao cadastro</span><select id="fia-${side}-file" aria-label="Arquivo STL da arcada ${label.toLowerCase()}"><option value="">Selecione um paciente primeiro</option></select></label><div class="fia-viewer-controls"><button class="fia-small-btn" type="button" data-load-remote="${side}">Abrir STL selecionado</button><button class="fia-small-btn" type="button" data-reset-view="fia-${side}-canvas" aria-label="Redefinir vista ${label.toLowerCase()}">Redefinir vista</button></div><label class="fia-field" for="fia-${side}-local"><span class="fia-help">Ou visualize um arquivo STL deste computador (somente nesta tela)</span><input id="fia-${side}-local" data-local-file="${side}" type="file" accept=".stl,model/stl" aria-label="Abrir arquivo STL local da arcada ${label.toLowerCase()}"></label><div class="fia-canvas-wrap"><canvas id="fia-${side}-canvas" aria-label="Visualizador 3D da arcada ${label.toLowerCase()}" role="img"></canvas><div class="fia-canvas-placeholder" id="fia-${side}-placeholder">Selecione um STL vinculado ou abra um arquivo deste computador.<br>Arraste para girar · use a roda do mouse para aproximar</div></div><p class="fia-model-meta" id="fia-${side}-meta" aria-live="polite"></p></article>`;
}

export function renderFluxoIaViewerPage() {
  const upper = ["18","17","16","15","14","13","12","11","21","22","23","24","25","26","27","28"];
  const lower = ["48","47","46","45","44","43","42","41","31","32","33","34","35","36","37","38"];
  return `${PAGE_STYLE}<main class="fluxo-ia-page"><header class="fia-head"><div><div class="fia-eyebrow">Fluxo Lab · Produção assistida</div><h1>Fluxo IA</h1><p>Escolha um trabalho já cadastrado, confira as malhas superior e inferior e organize a conferência dos dentes antes de preparar a produção.</p></div><span class="fia-preview-tag">Visualizador STL · piloto</span></header><div class="fia-steps" aria-label="Etapas do fluxo"><div class="fia-step is-current"><strong>1 · Trabalho</strong>Paciente já cadastrado</div><div class="fia-step"><strong>2 · Malhas STL</strong>Arcadas superior e inferior</div><div class="fia-step"><strong>3 · Conferência</strong>Elementos FDI na malha</div><div class="fia-step is-future"><strong>4 · Produção IA</strong>Integração em preparação</div></div><section class="fia-card" aria-labelledby="fia-case-title"><h2 id="fia-case-title">1. Selecione o paciente</h2><p class="fia-card-intro">A busca usa os trabalhos que sua conta já pode acessar no Fluxo Lab. Ela não cria nem duplica cadastros.</p><div class="fia-search-grid"><div class="fia-field"><label for="fia-patient-search">Paciente ou código do trabalho</label><input id="fia-patient-search" type="search" autocomplete="off" placeholder="Digite o nome ou código" aria-describedby="fia-search-help"><p class="fia-help" id="fia-search-help">Digite pelo menos 2 caracteres.</p><div id="fia-patient-results" class="fia-search-results" role="listbox" aria-label="Resultados de trabalhos"></div></div><div class="fia-field"><label for="fia-work-type">Tipo de trabalho</label><select id="fia-work-type"><option value="bite-splint">Placa de mordida · piloto</option><option disabled>Outros trabalhos · em preparação</option></select><p class="fia-help">A ordem de produção ainda não é enviada nesta versão.</p></div></div><p id="fia-selected-patient" class="fia-feedback" aria-live="polite">Nenhum trabalho selecionado</p><p id="fia-feedback" class="fia-feedback" role="status" aria-live="polite">Os resultados aparecem depois da busca.</p></section><section class="fia-card" aria-labelledby="fia-stl-title"><h2 id="fia-stl-title">2. Visualizador STL</h2><p class="fia-card-intro">Abra arquivos vinculados ao cadastro ou escolha arquivos locais para visualização. Os controles de rotação e zoom funcionam no próprio visualizador.</p><div class="fia-arches">${renderArch("superior","Arcada superior","UPPER")}${renderArch("inferior","Arcada inferior","LOWER")}</div></section><section class="fia-card" aria-labelledby="fia-teeth-title"><h2 id="fia-teeth-title">3. Conferência dos elementos dentários</h2><p class="fia-card-intro">Marcação manual para organizar a conferência do scan. Clique em cada dente para alternar entre os estados. “Não visível” descreve somente a malha; não determina ausência clínica.</p><div class="fia-teeth-grid"><div><p class="fia-help">Maxila · FDI</p>${renderToothButtons("superior",upper)}</div><div><p class="fia-help">Mandíbula · FDI</p>${renderToothButtons("inferior",lower)}</div><div class="fia-tooth-legend"><span><i class="fia-legend-dot"></i>Sem conferência</span><span><i class="fia-legend-dot present"></i>Observado na malha</span><span><i class="fia-legend-dot unseen"></i>Não visível na malha</span><span><i class="fia-legend-dot uncertain"></i>Dúvida</span><button type="button" class="fia-small-btn" data-reset-all>Limpar conferência</button></div></div><div class="fia-submit-row"><p>A detecção automática de dentes e o envio à fila local do Fluxo IA ainda não estão conectados. Nenhuma ordem será enviada nem dado será salvo nesta tela.</p><button class="fia-submit" type="button" disabled aria-disabled="true">Enviar para produção · em preparação</button></div><div class="fia-status-grid"><div class="fia-status"><strong>Paciente</strong><span>Usa o cadastro já existente no Web.</span></div><div class="fia-status"><strong>Arquivos</strong><span>Visualização do STL no navegador; arquivo local permanece neste dispositivo.</span></div><div class="fia-status"><strong>Próxima etapa</strong><span>Conectar a conferência confirmada à fila do Fluxo IA.</span></div></div></section><aside class="fia-notice">Este visualizador serve para inspeção do scan. A classificação automática dos dentes, a criação da ordem de produção e a geração de trabalho no Exocad não estão ativos nesta etapa.</aside></main>${PAGE_SCRIPT}`;
}

export async function handleFluxoIaRoutes(request, env, url, caminho, metodo, deps) {
  if (metodo !== "GET") return null;
  const pagina = caminho === "/digital/fluxo-ia";
  const busca = caminho === "/api/digital/fluxo-ia/pacientes";
  const trabalhoMatch = caminho.match(/^\/api\/digital\/fluxo-ia\/trabalhos\/(\d+)$/);
  if (!pagina && !busca && !trabalhoMatch) return null;

  const usuario = await deps.obterUsuarioLogado(request, env);
  if (!usuario) return pagina ? deps.redirect("/") : deps.jsonResponseV32({ mensagem: "Sessão expirada." }, 401);
  if (!deps.usuarioTemAreaDigital(usuario)) return pagina ? deps.textResponse("Acesso negado à Área Digital.", 403) : deps.jsonResponseV32({ mensagem: "Acesso negado à Área Digital." }, 403);

  if (pagina) return deps.htmlResponse(deps.layout(renderFluxoIaViewerPage(), "Fluxo IA", usuario));
  if (busca) {
    const termo = String(url.searchParams.get("q") || "").trim().slice(0, 60);
    if (termo.length < 2) return deps.jsonResponseV32({ itens: [] });
    const visibilidade = deps.clausulaVisibilidadeTrabalhoDigitalV345(usuario, "t");
    const resultado = await env.db.prepare(`
      SELECT t.id,t.codigo,t.paciente,t.municipio
      FROM trabalhos t
      WHERE COALESCE(t.excluido,0)=0
        AND (t.codigo LIKE ? OR t.paciente LIKE ? OR COALESCE(t.municipio,'') LIKE ?)
        ${visibilidade.sql}
      ORDER BY t.id DESC
      LIMIT 20
    `).bind(`%${termo}%`, `%${termo}%`, `%${termo}%`, ...visibilidade.args).all();
    return deps.jsonResponseV32({ itens: resultado.results || [] });
  }

  const trabalhoId = Number(trabalhoMatch[1]);
  if (!Number.isSafeInteger(trabalhoId) || trabalhoId < 1) return deps.jsonResponseV32({ mensagem: "Trabalho inválido." }, 400);
  const trabalho = await deps.obterTrabalho(env, trabalhoId);
  if (!trabalho || Number(trabalho.excluido || 0) || !(await deps.usuarioPodeVerTrabalhoDigitalV345(env, usuario, trabalhoId))) {
    return deps.jsonResponseV32({ mensagem: "Paciente/trabalho não encontrado." }, 404);
  }
  const resultado = await env.db.prepare(`
    SELECT id,nome_original,nome_exibicao,arcada,categoria,versao,tamanho_bytes
    FROM arquivos_stl
    WHERE trabalho_id=? AND status='ATIVO'
    ORDER BY id DESC
    LIMIT 80
  `).bind(trabalhoId).all();
  return deps.jsonResponseV32({
    trabalho: { id: trabalho.id, codigo: trabalho.codigo, paciente: trabalho.paciente, municipio: trabalho.municipio },
    arquivos: resultado.results || []
  });
}
