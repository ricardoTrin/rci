// JS exclusivo de home.html extraído do backup
$(function () {
  if (!localStorage.getItem("rca_userName")) {
    window.location.href = "login.html";
    return;
  }

  // Simulated logged user (prefer localStorage)
  var storedUser = localStorage.getItem("rca_userName") || "Nao logado";
  $("#userName").text(storedUser);

  function initCounts() {
    // Initialize counts from localStorage or defaults
    var defaultData = {
      imoveis: 0,
      contrib: 0,
      bairros: 0,
      lograd: 0,
    };
    localStorage.setItem("rca_counts", JSON.stringify(defaultData));
  }

  var newData = {
    imoveis: JSON.parse(localStorage.getItem("rca_imoveis") || "[]").length,
    contrib: JSON.parse(localStorage.getItem("rca_imoveis") || "[]").length,
    bairros: JSON.parse(localStorage.getItem("rca_bairros") || "[]").length,
    lograd: JSON.parse(localStorage.getItem("rca_logradouros") || "[]").length,
  };
  localStorage.setItem("rca_counts", JSON.stringify(newData));

  function loadCounts() {
    var d =
      JSON.parse(localStorage.getItem("rca_counts") || "null") || defaultData;
    $("#countImoveis").text(d.imoveis);
    $("#countContrib").text(d.contrib);
    $("#countBairros").text(d.bairros);
    $("#countLograd").text(d.lograd);
    $("#bigImoveis").text(d.imoveis);
    $("#bigContrib").text(d.contrib);
    $("#bigBairros").text(d.bairros);
    $("#bigLograd").text(d.lograd);
  }
  loadCounts();

  // Toast helper
  function toast(msg, timeout) {
    var $t = $("#toast");
    $t.text(msg).fadeIn(160);
    clearTimeout($t.data("timeoutId"));
    var id = setTimeout(function () {
      $t.fadeOut(200);
    }, timeout || 2200);
    $t.data("timeoutId", id);
  }

  // Online/offline detection
  function updateOnlineStatus() {
    var online = navigator.onLine;
    $("#statusText").text(online ? "Online" : "Offline");
    $("#statusDot").css("background", online ? "var(--green)" : "var(--red)");
    if (!online)
      toast(
        "Você está offline. Algumas funções podem ficar indisponíveis.",
        3500
      );
  }
  window.addEventListener("online", updateOnlineStatus);
  window.addEventListener("offline", updateOnlineStatus);
  updateOnlineStatus();

  // Buttons: simulate carga (download) and descarga (upload)
  var $btnDownload = $("#btnDownload"),
    $btnUpload = $("#btnUpload");

  // Utility to simulate network operation
  function simulateOperation($btn, label, cb) {
    var originalHtml = $btn.html();
    $btn.prop("disabled", true);
    $btn.html('<span class="spinner" aria-hidden="true"></span> ' + label);
    setTimeout(function () {
      $btn.prop("disabled", false);
      $btn.html(originalHtml);
      if (cb) cb();
    }, 1200 + Math.random() * 900);
  }

  // Download (Carga) -> fetch from server and replace local DB (simulated)
  $btnDownload.on("click", function () {
    if (!navigator.onLine) {
      toast("Sem conexão. Baixar dados requer internet.", 2500);
      return;
    }
    simulateOperation($btnDownload, "Baixando...", function () {
      const dataBrasil = new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' }).replace(',', '');
      localStorage.setItem('rca_lastSync', dataBrasil);

      //realiza aqui a carga dos dados do servidor
      var distritos = [
        { id: "D1", nome: "Distrito 1" },
        { id: "D2", nome: "Distrito 2" },
        { id: "D3", nome: "Distrito 3" },
        { id: "D4", nome: "Distrito 4" },
      ];
      localStorage.setItem("rca_distritos", JSON.stringify(distritos));
      
      var setores = [
        { id: "S1", distritoId: "D1", nome: "Setor 1-A" },
        { id: "S2", distritoId: "D1", nome: "Setor 1-B" },
        { id: "S3", distritoId: "D2", nome: "Setor 2-A" },
        { id: "S4", distritoId: "D2", nome: "Setor 2-B" },
        { id: "S5", distritoId: "D3", nome: "Setor 3-A" },
        { id: "S6", distritoId: "D4", nome: "Setor 4-A" },
      ];
      localStorage.setItem("rca_setores", JSON.stringify(setores));
      
      var bairros = [
        { id: "B1", setorId: "S1", nome: "Bairro A1" },
        { id: "B2", setorId: "S1", nome: "Bairro A2" },
        { id: "B3", setorId: "S2", nome: "Bairro B1" },
        { id: "B4", setorId: "S2", nome: "Bairro B2" },
        { id: "B5", setorId: "S3", nome: "Bairro C1" },
        { id: "B6", setorId: "S4", nome: "Bairro D1" },
        { id: "B7", setorId: "S5", nome: "Bairro E1" },
        { id: "B8", setorId: "S6", nome: "Bairro F1" },
      ];
      localStorage.setItem("rca_bairros", JSON.stringify(bairros));
      
      var lograd = [
        {
          id: "L1",
          bairroId: "B1",
          nome: "Rua das Flores",
        },
        {
          id: "L2",
          bairroId: "B1",
          nome: "Avenida Central",
        },
        {
          id: "L3",
          bairroId: "B2",
          nome: "Travessa do Sol",
        },
        {
          id: "L4",
          bairroId: "B3",
          nome: "Rua 7 de Setembro",
        },
        {
          id: "L5",
          bairroId: "B4",
          nome: "Alameda dos Ipês",
        },
        {
          id: "L6",
          bairroId: "B5",
          nome: "Praça Rui Barbosa",
        },
        {
          id: "L7",
          bairroId: "B6",
          nome: "Estrada Real",
        },
        {
          id: "L8",
          bairroId: "B7",
          nome: "Largo São João",
        },
        {
          id: "L9",
          bairroId: "B8",
          nome: "Rua Nova",
        },
      ];
      localStorage.setItem("rca_logradouros", JSON.stringify(lograd));
      
      var im = [
        {
          id: "I00001",
          logradouroId: "L1",
          numero: "120",
          proprietario: {
            nome: "João Silva",
            cpf: "111.444.777-35",
          },
          recadastrado: false,
          situacao: 'Importado',
          area: {
            frente: 10,
            fundo: 10,
            ld: 20,
            le: 20,
          },
          caracteristicas: {
            topografia: "Plano",
            tipo_uso: "Residencial",
          },
          fotos: [],
        },
        {
          id: "I00002",
          logradouroId: "L2",
          numero: "45",
          proprietario: {
            nome: "Maria Souza",
            cpf: "223.456.789-09",
          },
          recadastrado: false,
          situacao: 'Importado',
          area: {
            frente: 12,
            fundo: 12,
            ld: 24,
            le: 24,
          },
          caracteristicas: {
            topografia: "Aclive",
            tipo_uso: "Comercial",
          },
          fotos: [],
        },
      ];
      localStorage.setItem("rca_imoveis", JSON.stringify(im));
      

      // Simulated payload: random increment
      var newData = {
        imoveis: JSON.parse(localStorage.getItem("rca_imoveis")).length,
        contrib: JSON.parse(localStorage.getItem("rca_imoveis")).length,
        bairros: JSON.parse(localStorage.getItem("rca_bairros")).length,
        lograd: JSON.parse(localStorage.getItem("rca_logradouros")).length,
      };
      localStorage.setItem("rca_counts", JSON.stringify(newData));
      loadCounts();
      toast("Dados atualizados (carga) com sucesso.", 2200);
    });
  });

  // Upload (Descarga) -> send local changes to server (simulated)
  $btnUpload.on("click", function () {
    // allow upload offline? Usually requires internet
    if (!navigator.onLine) {
      toast("Sem conexão. Envio requer internet.", 2500);
      return;
    }
    simulateOperation($btnUpload, "Enviando...", function () {
      // simulate success - clear a "pending" flag
      const dataBrasil = new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' }).replace(',', '');
      localStorage.setItem('rca_lastSync', dataBrasil);
      toast("Dados enviados com sucesso.", 1800);
      localStorage.removeItem("rca_distritos"); 
      localStorage.removeItem("rca_setores");
      localStorage.removeItem("rca_bairros");
      localStorage.removeItem("rca_logradouros");
      localStorage.removeItem("rca_imoveis");
      initCounts();
      loadCounts();
    });
  });

  $("#statImoveis").on("click", function () {
    // Redirect to imovel.html
    window.location.href = "imovel.html";
  });

  $("#statContrib").on("click", function () {
    // Redirect to contribuinte.html
    window.location.href = "contribuinte.html";
  });

  // Bottom navigation handling: redirect to other pages
  $(".nav-item").on("click", function () {
    var tab = $(this).data("tab");
    if (tab === "home") {
      // já está na home, não faz nada
      return;
    } else if (tab === "imovel") {
      window.location.href = "imovel.html";
    } else if (tab === "contrib") {
      window.location.href = "contribuinte.html";
    } else if (tab === "config") {
      window.location.href = "configuracao.html";
    }
  });

  // Optional: allow user name change in settings (persist)
  // Double-click welcome name to change (small convenience)
  $("#userName").on("dblclick", function () {
    var current = $(this).text();
    var newName = prompt("Atualizar nome exibido:", current);
    if (newName && newName.trim().length) {
      newName = newName.trim();
      localStorage.setItem("rca_userName", newName);
      $(this).text(newName);
      toast("Nome atualizado.", 1300);
    }
  });

  // Accessibility: keyboard nav for bottom menu
  $(".nav-item")
    .attr("tabindex", 0)
    .on("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        $(this).trigger("click");
        e.preventDefault();
      }
    });
});
