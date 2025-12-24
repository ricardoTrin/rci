(function(){
  // Dependências: jQuery, jQuery.mask (already loaded by the page)
  $(function(){
    // Máscara CPF/CNPJ adaptativa
    if ($.fn.mask) {
      $('#p_cpfcnpj').mask('000.000.000-009');
      $('#p_cpfcnpj').on('input delete', function() {
        var value = $(this).val().replace(/\D/g, '');
        if (value.length < 11) {
          $(this).mask('000.000.000-009');
        } else {
          $(this).mask('00.000.000/0000-00');
        }
      });
    }

    var STORAGE_IMOVEIS = 'rca_imoveis';

    function toast(msg, t) {
      t = t || 2200;
      $('#toast').stop(true, true).text(msg).fadeIn(120).delay(t).fadeOut(200);
    }

    function load(key) {
      try {
        var s = localStorage.getItem(key);
        return s ? JSON.parse(s) : [];
      } catch (e) {
        return [];
      }
    }

    function save(key, v) {
      localStorage.setItem(key, JSON.stringify(v));
    }

    var state = { distrito:null, setor:null, bairro:null, logradouro:null };
    var wizard = { currentStep:1, editingId:null, photos:[], coords:{lat:null, lon:null} };

    /* ---------- UI render functions (unchanged) ---------- */
    // ... (kept as in original) -- for brevity, we include full earlier functions
    function renderDistritos(){
      var ds = load('rca_distritos');
      var $out = $('#list-distritos').empty();
      ds.forEach(function(d){
        var $c = $('<div class="card" tabindex="0" role="button"></div>');
        $c.append('<div class="left"><div class="avatar">D</div><div><div style="font-weight:700;">' + escapeHtml(d.nome) + '</div><div class="meta">ID: ' + d.id + '</div></div></div>');
        $c.on('click keypress', function(e){
          if (e.type === 'click' || (e.type === 'keypress' && (e.key === 'Enter' || e.key === ' '))){
            state.distrito = d; state.setor = null; state.bairro = null; state.logradouro = null;
            renderSetores(); renderBairros(); renderLogradouros();
            $('#btn1-next').prop('disabled', false);
            toast('Distrito selecionado: ' + d.nome);
          }
        });
        $out.append($c);
      });
    }

    function renderSetores(){
      var setores = load('rca_setores').filter(function(s){ return s.distritoId === (state.distrito && state.distrito.id); });
      var $out = $('#list-setores').empty();
      setores.forEach(function(s){
        var $c = $('<div class="card" tabindex="0" role="button"></div>');
        $c.append('<div class="left"><div class="avatar">S</div><div><div style="font-weight:700;">' + escapeHtml(s.nome) + '</div><div class="meta">ID: ' + s.id + '</div></div></div>');
        $c.on('click keypress', function(e){
          if (e.type === 'click' || (e.type === 'keypress' && (e.key === 'Enter' || e.key === ' '))){
            state.setor = s; state.bairro = null; state.logradouro = null;
            renderBairros(); renderLogradouros();
            $('#btn2-next').prop('disabled', false);
            toast('Setor selecionado: ' + s.nome);
          }
        });
        $out.append($c);
      });
    }

    function renderBairros(){
      var bairros = load('rca_bairros').filter(function(b){ return b.setorId === (state.setor && state.setor.id); });
      var $out = $('#list-bairros').empty();
      bairros.forEach(function(b){
        var $c = $('<div class="card" tabindex="0" role="button"></div>');
        $c.append('<div class="left"><div class="avatar">B</div><div><div style="font-weight:700;">' + escapeHtml(b.nome) + '</div><div class="meta">ID: ' + b.id + '</div></div></div>');
        $c.on('click keypress', function(e){
          if (e.type === 'click' || (e.type === 'keypress' && (e.key === 'Enter' || e.key === ' '))){
            state.bairro = b; state.logradouro = null; renderLogradouros(); $('#btn3-next').prop('disabled', false); toast('Bairro selecionado: ' + b.nome);
          }
        });
        $out.append($c);
      });
    }

    function renderLogradouros(){
      var lograd = load('rca_logradouros').filter(function(l){ return l.bairroId === (state.bairro && state.bairro.id); });
      var $out = $('#list-logradouros').empty();
      lograd.forEach(function(l){
        var $c = $('<div class="card" tabindex="0" role="button"></div>');
        $c.append('<div class="left"><div class="avatar">L</div><div><div style="font-weight:700;">' + escapeHtml(l.nome) + '</div><div class="meta">ID: ' + l.id + '</div></div></div>');
        $c.on('click keypress', function(e){
          if (e.type === 'click' || (e.type === 'keypress' && (e.key === 'Enter' || e.key === ' '))){ state.logradouro = l; $('#btn4-next').prop('disabled', false); toast('Logradouro selecionado: ' + l.nome); }
        });
        $out.append($c);
      });
    }

    function renderImoveisList(){
      var all = load(STORAGE_IMOVEIS) || [];
      var filtered = all.filter(function(im){ return im.logradouroId === (state.logradouro && state.logradouro.id); });
      var $out = $('#list-imoveis').empty();
      if (filtered.length === 0) {
        $out.append('<div class="card"><div class="left"><div><div style="font-weight:700;">Nenhum imóvel encontrado neste logradouro</div><div class="meta">Você pode cadastrar um novo imóvel</div></div></div></div>');
      } else {
        filtered.forEach(function(im){
          var $c = $('<div class="card"></div>');
          var left = '<div class="left"><div class="avatar">I</div><div><div style="font-weight:700;">Imóvel ' + escapeHtml(im.id) + '</div><div class="meta">' + escapeHtml(im.numero || 's/n') + ' • ' + escapeHtml(im.proprietario && im.proprietario.nome || '') + '</div></div></div>';
          $c.append(left);
          var $controls = $('<div class="controls"></div>');
          var $edit = $('<button class="btn">Editar</button>');
          $edit.on('click', function(){ openWizardEdit(im.id); });
          $controls.append($edit); $c.append($controls); $out.append($c);
        });
      }
    }

    // Navigation between panels and flow
    $('#btn1-next').on('click', function(){ showPanel(2); });
    $('#btn2-back').on('click', function(){ showPanel(1); });
    $('#btn2-next').on('click', function(){ showPanel(3); });
    $('#btn3-back').on('click', function(){ showPanel(2); });
    $('#btn3-next').on('click', function(){ showPanel(4); });
    $('#btn4-back').on('click', function(){ showPanel(3); });
    $('#btn4-next').on('click', function(){ showPanel(5); renderImoveisList(); });
    $('#btn5-back').on('click', function(){ showPanel(4); });

    function markFlow(stepIndex){ for (var i=1;i<=5;i++){ var el = $('#step-'+i); if (i===stepIndex) el.addClass('active'); else el.removeClass('active'); } }
    function showPanel(n){ for (var i=1;i<=5;i++){ $('#panel-'+i).hide(); } $('#panel-'+n).show(); markFlow(n); }

    function openWizardNew(){ wizard.editingId = null; wizard.currentStep = 1; wizard.photos = []; wizard.coords = { lat:null, lon:null }; if ($('#wizardTitle').length) $('#wizardTitle').text('Novo Imóvel'); showWizardStep(1); clearWizardForm(); if (state.logradouro) $('#loc_lograd').val(state.logradouro.nome || ''); if (state.bairro) $('#loc_bairro').val(state.bairro.nome || ''); $('#wizard').fadeIn(160).attr('aria-hidden','false'); checkWizardValidity(); }

    function openWizardEdit(id){
      var all = load(STORAGE_IMOVEIS); var item = all.find(function(i){ return i.id === id; });
      if (!item) { toast('Imóvel não encontrado'); return; }
      wizard.editingId = id; wizard.photos = (item.fotos || []).slice(); wizard.coords = { lat: item.coords && item.coords.lat || null, lon: item.coords && item.coords.lon || null };
      if ($('#wizardTitle').length) $('#wizardTitle').text('Editar Imóvel ' + id);
      showWizardStep(1); populateWizardForm(item); $('#wizard').fadeIn(160).attr('aria-hidden','false'); checkWizardValidity();
    }

    function populateWizardForm(item){
      $('#p_cpfcnpj').val(item.proprietario && item.proprietario.cpf || '');
      $('#p_nome').val(item.proprietario && item.proprietario.nome || '');
      $('#p_tel').val(item.proprietario && item.proprietario.telefone || '');
      $('#p_email').val(item.proprietario && item.proprietario.email || '');
      $('#r_cpfcnpj').val(item.responsavel && item.responsavel.cpf || '');
      $('#r_nome').val(item.responsavel && item.responsavel.nome || '');
      $('#r_tel').val(item.responsavel && item.responsavel.telefone || '');
      $('#r_email').val(item.responsavel && item.responsavel.email || '');
      $('#loc_cidade').val(item.endereco && item.endereco.cidade || '');
      $('#loc_estado').val(item.endereco && item.endereco.estado || '');
      $('#loc_bairro').val(item.endereco && item.endereco.bairro || '');
      $('#loc_lograd').val(item.endereco && item.endereco.logradouro || '');
      $('#loc_num').val(item.endereco && item.endereco.numero || '');
      $('#loc_comp').val(item.endereco && item.endereco.complemento || '');
      if (wizard.coords.lat && wizard.coords.lon){ $('#coordsPreview').text('Lat: ' + wizard.coords.lat.toFixed(6) + ' , Lon: ' + wizard.coords.lon.toFixed(6)); } else { $('#coordsPreview').text('Lat: — , Lon: —'); }
      $('#area_frente').val(item.area && item.area.frente || ''); $('#area_fundo').val(item.area && item.area.fundo || ''); $('#area_ld').val(item.area && item.area.ld || ''); $('#area_le').val(item.area && item.area.le || '');
      $('#c_topografia').val(item.caracteristicas && item.caracteristicas.topografia || ''); $('#c_pedologia').val(item.caracteristicas && item.caracteristicas.pedologia || ''); $('#c_estrutura').val(item.caracteristicas && item.caracteristicas.estrutura || '');
      $('#c_edificacao').val(item.caracteristicas && item.caracteristicas.edificacao || ''); $('#c_tipo_uso').val(item.caracteristicas && item.caracteristicas.tipo_uso || ''); $('#c_rev_int').val(item.caracteristicas && item.caracteristicas.rev_int || '');
      $('#c_rev_ext').val(item.caracteristicas && item.caracteristicas.rev_ext || ''); $('#c_cobertura').val(item.caracteristicas && item.caracteristicas.cobertura || ''); $('#c_piso').val(item.caracteristicas && item.caracteristicas.piso || ''); $('#c_padrao').val(item.caracteristicas && item.caracteristicas.padrao || '');
      renderPhotosPreview();
    }

    function clearWizardForm(){ $('#wizardForm')[0].reset(); $('#coordsPreview').text('Lat: — , Lon: —'); $('#photosPreview').empty(); }
    $('#btnNewImovel').on('click', openWizardNew);

    // Close/hide wizard button (guarded)
    $('#wizardClose').on('click', function(){ if ($('#wizard').length) { $('#wizard').fadeOut(120).attr('aria-hidden','true'); } });

    $('#wizBack').on('click', function(){ if (wizard.currentStep > 1){ showWizardStep(wizard.currentStep - 1); checkWizardValidity(); } });
    $('#wizNext').on('click', function(){ if (wizard.currentStep < 6){ if (!validateWizardStep(wizard.currentStep)) return; showWizardStep(wizard.currentStep + 1); checkWizardValidity(); } });

    function showWizardStep(n){ wizard.currentStep = n; $('.wizard .step-content').removeClass('active'); $('.wizard .step-content[data-step="'+n+'"]').addClass('active'); for (var i=1;i<=6;i++){ $('#wiz-step-'+i).toggleClass('active', i===n); } $('#wizBack').prop('disabled', n===1); $('#wizNext').toggle(n<6); $('#wizSave').toggle(n===6); }

    function validateWizardStep(step){ if (step===1){ var nome = $('#p_nome').val().trim(); if (!nome) { toast('Informe o nome do proprietário'); return false; } } if (step===3){ if (!$('#loc_lograd').val().trim() && !$('#loc_bairro').val().trim() && !(wizard.coords.lat && wizard.coords.lon)) { toast('Informe logradouro ou bairro, ou capture a localização'); return false; } } if (step===5){ var selects = $('#c_topografia,#c_pedologia,#c_estrutura,#c_edificacao,#c_tipo_uso,#c_rev_int,#c_rev_ext,#c_cobertura,#c_piso,#c_padrao'); var ok = false; selects.each(function(){ if ($(this).val()) ok = true; }); if (!ok) { toast('Selecione ao menos uma característica'); return false; } } return true; }

    $('#wizSave').on('click', function(){
      var proprietario = { cpf: $('#p_cpfcnpj').val().trim(), nome: $('#p_nome').val().trim(), telefone: $('#p_tel').val().trim(), email: $('#p_email').val().trim() };
      var responsavel = { cpf: $('#r_cpfcnpj').val().trim(), nome: $('#r_nome').val().trim(), telefone: $('#r_tel').val().trim(), email: $('#r_email').val().trim() };
      var endereco = { cidade: $('#loc_cidade').val().trim(), estado: $('#loc_estado').val().trim(), bairro: $('#loc_bairro').val().trim(), logradouro: $('#loc_lograd').val().trim(), numero: $('#loc_num').val().trim(), complemento: $('#loc_comp').val().trim() };
      var area = { frente: parseFloat($('#area_frente').val()) || 0, fundo: parseFloat($('#area_fundo').val()) || 0, ld: parseFloat($('#area_ld').val()) || 0, le: parseFloat($('#area_le').val()) || 0 };
      var caracteristicas = { topografia: $('#c_topografia').val(), pedologia: $('#c_pedologia').val(), estrutura: $('#c_estrutura').val(), edificacao: $('#c_edificacao').val(), tipo_uso: $('#c_tipo_uso').val(), rev_int: $('#c_rev_int').val(), rev_ext: $('#c_rev_ext').val(), cobertura: $('#c_cobertura').val(), piso: $('#c_piso').val(), padrao: $('#c_padrao').val() };
      var fotos = wizard.photos.slice(); var coords = wizard.coords;
      if (!proprietario.nome) { toast('Nome do proprietário é obrigatório'); showWizardStep(1); return; }
      var imoveis = load(STORAGE_IMOVEIS);
      if (wizard.editingId) {
        var idx = imoveis.findIndex(function(i){ return i.id === wizard.editingId; });
        if (idx === -1) { toast('Registro não encontrado'); return; }
        imoveis[idx] = $.extend({}, imoveis[idx], { proprietario: proprietario, responsavel: responsavel, endereco: endereco, area: area, caracteristicas: caracteristicas, fotos: fotos, coords: coords, recadastrado: true });
        toast('Imóvel atualizado');
      } else {
        var max = 0; imoveis.forEach(function(i){ var n = parseInt((i.id || '').replace(/\D/g,'')) || 0; if (n>max) max = n; });
        var newid = 'I' + String(max + 1).padStart(5,'0');
        imoveis.unshift({ id:newid, logradouroId: (state.logradouro && state.logradouro.id) || null, numero: endereco.numero || '', proprietario: proprietario, responsavel: responsavel, endereco: endereco, area: area, caracteristicas: caracteristicas, fotos: fotos, coords: coords, recadastrado: true, situacao: 'Novo' });
        toast('Imóvel cadastrado: ' + newid);
      }
      save(STORAGE_IMOVEIS, imoveis); renderImoveisList(); $('#wizard').fadeOut(160).attr('aria-hidden','true');
    });

    $('#btnAddPhoto').on('click', function(){ $('#photosInput').trigger('click'); });
    $('#photosInput').on('change', function(e){ var files = Array.from(e.target.files || []); if (files.length === 0) return; files.forEach(function(f){ var reader = new FileReader(); reader.onload = function(ev){ wizard.photos.push(ev.target.result); renderPhotosPreview(); }; reader.readAsDataURL(f); }); $(this).val(''); });
    $('#btnClearPhotos').on('click', function(){ wizard.photos = []; renderPhotosPreview(); });

    function renderPhotosPreview(){ var $p = $('#photosPreview').empty(); wizard.photos.forEach(function(dataUrl, idx){ var img = $('<img class="photo-thumb">').attr('src', dataUrl); var del = $('<button class="btn secondary" title="Remover foto" style="padding:6px;font-size:12px">Remover</button>'); del.on('click', function(){ wizard.photos.splice(idx,1); renderPhotosPreview(); }); var wrap = $('<div style="display:flex;flex-direction:column;align-items:center;gap:6px"></div>'); wrap.append(img).append(del); $p.append(wrap); }); }

    // Improved geolocation handling: checks permission API and provides clearer messages
    function requestGeolocation(){
      toast('Capturando localização...');
      navigator.geolocation.getCurrentPosition(function(pos){
        wizard.coords.lat = pos.coords.latitude; wizard.coords.lon = pos.coords.longitude;
        $('#coordsPreview').text('Lat: ' + wizard.coords.lat.toFixed(6) + ' , Lon: ' + wizard.coords.lon.toFixed(6));
        toast('Localização capturada'); checkWizardValidity();
      }, function(err){
        var msg = '';
        if (err && typeof err.code === 'number'){
          if (err.code === 1) msg = 'Permissão negada. Verifique se o site está em HTTPS e se a permissão foi concedida.';
          else if (err.code === 2) msg = 'Posição indisponível.';
          else if (err.code === 3) msg = 'Tempo esgotado ao obter localização.';
        }
        msg = msg || (err && err.message) || 'Erro ao capturar localização.';
        toast('Erro ao capturar localização: ' + msg, 4500);
      }, { enableHighAccuracy:true, timeout:15000 });
    }

    $('#btnCaptureLocation').on('click', function(){
      if (!navigator.geolocation){ toast('Geolocalização não suportada neste dispositivo'); return; }

      // If the Permission API is available, check first
      if (navigator.permissions && navigator.permissions.query){
        try {
          navigator.permissions.query({ name: 'geolocation' }).then(function(status){
            if (status.state === 'denied'){
              // Informative message: also mention HTTPS
              var proto = window.location.protocol;
              var hint = (proto !== 'https:' && window.location.hostname !== 'localhost') ? ' Atenção: geolocalização exige HTTPS em sites remotos.' : '';
              toast('Permissão de localização negada. Ative-a nas configurações do navegador.' + hint, 6000);
            } else {
              // state = 'granted' or 'prompt'
              requestGeolocation();
            }
          }).catch(function(){
            // If the query fails, attempt to request position directly
            requestGeolocation();
          });
        } catch(e){
          requestGeolocation();
        }
      } else {
        // No Permissions API; attempt to request position and handle errors
        requestGeolocation();
      }
    });

    var options = { topografia:['Plano','Aclive','Declive','Ondulado','Irregular'], pedologia:['Argiloso','Siltoso','Arenoso','Misto','Rochoso'], estrutura:['Alvenaria','Madeira','Mista','Sem edificação','Pré-moldada'], edificacao:['Unifamiliar','Multifamiliar','Comercial','Industrial','Terreno'], tipo_uso:['Residencial','Comercial','Misto','Público','Agrícola'], rev_int:['Pintura','Azulejo','Revestimento','Sem','Madeira'], rev_ext:['Pintura','Textura','Revestimento','Sem','Pastilha'], cobertura:['Telha Cerâmica','Telha Metálica','Laje','Fibrocimento','Shingle'], piso:['Cerâmica','Madeira','Cimento','Vinílico','Carpete'], padrao:['Baixo','Médio','Alto','Luxo','Padrão Comercial'] };
    Object.keys(options).forEach(function(k){ var sel = $('#c_' + k); if (sel.length){ sel.empty().append('<option value="">(Selecione)</option>'); options[k].forEach(function(opt){ sel.append('<option value="'+ escapeHtml(opt) + '">' + escapeHtml(opt) + '</option>'); }); } });

    function checkWizardValidity(){ var step = wizard.currentStep; var nextEnabled = true; if (step===1) nextEnabled = ($('#p_nome').val().trim().length > 0); else if (step===2) nextEnabled = true; else if (step===3) nextEnabled = ($('#loc_lograd').val().trim().length > 0) || ($('#loc_bairro').val().trim().length > 0) || (wizard.coords.lat && wizard.coords.lon); else if (step===4) nextEnabled = true; else if (step===5){ var any=false; $('#c_topografia,#c_pedologia,#c_estrutura,#c_edificacao,#c_tipo_uso,#c_rev_int,#c_rev_ext,#c_cobertura,#c_piso,#c_padrao').each(function(){ if ($(this).val()) any = true; }); nextEnabled = any; } else nextEnabled = true; $('#wizNext').prop('disabled', !nextEnabled); }
    $(document).on('input change', '#p_nome,#loc_lograd,#loc_bairro,#area_frente,#area_fundo,#area_ld,#area_le,#c_topografia,#c_pedologia,#c_estrutura,#c_edificacao,#c_tipo_uso,#c_rev_int,#c_rev_ext,#c_cobertura,#c_piso,#c_padrao', function(){ checkWizardValidity(); });

    function openWizardEditSame(id){ var imoveis = load(STORAGE_IMOVEIS); var item = imoveis.find(function(i){ return i.id === id; }); if (!item){ toast('Imóvel não encontrado'); return; } wizard.editingId = id; wizard.photos = (item.fotos || []).slice(); wizard.coords = item.coords || { lat:null, lon:null }; if ($('#wizardTitle').length) $('#wizardTitle').text('Editar Imóvel ' + id); showWizardStep(1); populateWizardForm(item); $('#wizard').fadeIn(160).attr('aria-hidden','false'); checkWizardValidity(); }
    function openWizardEdit(id){ openWizardEditSame(id); }

    function escapeHtml(str){ if (str === undefined || str === null) return ''; return String(str).replace(/[&<>"'`]/g, function(m){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','`':'&#x60;'})[m]; }); }

    renderDistritos(); renderSetores(); renderBairros(); renderLogradouros(); renderImoveisList();

    // Standardize bottom-nav behavior: navigate to pages (instead of demo alerts)
    $('.nav-item').attr('tabindex', 0).off('click keydown').on('click keydown', function(e){
      if (e.type === 'click' || e.key === 'Enter' || e.key === ' '){
        var tab = $(this).data('tab');
        if (tab === 'home') window.location.href = 'home.html';
        else if (tab === 'imovel') window.location.href = 'imovel.html';
        else if (tab === 'contrib') window.location.href = 'contribuinte.html';
        else if (tab === 'config') window.location.href = 'configuracao.html';
      }
    });

  });
})();
