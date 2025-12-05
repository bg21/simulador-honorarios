$(document).ready(function() {

    var preco_orcamento = "0,00";
    $("#preco_orcamento").html(preco_orcamento);

    // Função para calcular o preço do orçamento localmente
    // Baseada na lógica REAL do simulador da Nacional Contabilidade
    // Lógica descoberta através de análise do endpoint do servidor
    
    // REGRA PRINCIPAL: A partir de 31 empregados, valores FIXOS por faturamento
    // ME, 31+ emp, fat 2: R$ 349,00
    // ME, 31+ emp, fat 3: R$ 499,00  
    // ME, 31+ emp, fat 4: R$ 699,00
    
    function calcularPrecoOrcamento(tipo_servico, qtd_empregados, faturamento) {
        var qtdEmp = parseInt(qtd_empregados) || 0;
        
        // REGRA ESPECIAL: A partir de 31 empregados para ME, valores FIXOS
        if (qtdEmp >= 31 && tipo_servico == '2') {
            if (faturamento == '2') return '349,00';
            if (faturamento == '3') return '499,00';
            if (faturamento == '4') return '699,00';
        }
        
        // CÁLCULO PROGRESSIVO para outros casos
        var precoBase = 0;
        var valorEmpregados = 0;
        
        if (tipo_servico == '1') { // MEI
            if (qtdEmp >= 5) {
                return '99,90'; // Valor fixo a partir de 5 empregados
            }
            precoBase = 149.80;
            valorEmpregados = qtdEmp * 10; // R$ 10 por empregado
        } 
        else if (tipo_servico == '2') { // ME - Micro Empresa
            // Base por faturamento (valores reais do servidor)
            if (faturamento == '1') precoBase = 199.90;
            else if (faturamento == '2') precoBase = 548.90;
            else if (faturamento == '3') precoBase = 698.90;
            else if (faturamento == '4') precoBase = 898.90;
            else precoBase = 199.90; // Default
            
            // Valor por empregado (até 30) - baseado em dados reais
            if (qtdEmp > 0 && qtdEmp <= 30) {
                // Valores aproximados baseados nos testes reais
                if (qtdEmp <= 5) {
                    valorEmpregados = qtdEmp * 34; // Diferença: 170/5 = 34
                } else if (qtdEmp <= 10) {
                    valorEmpregados = 170 + (qtdEmp - 5) * 30; // Diferença: 150/5 = 30
                } else if (qtdEmp <= 15) {
                    valorEmpregados = 320 + (qtdEmp - 10) * 16; // Diferença: 80/5 = 16
                } else if (qtdEmp <= 20) {
                    valorEmpregados = 400 + (qtdEmp - 15) * 60; // Diferença: 300/5 = 60
                } else if (qtdEmp <= 25) {
                    valorEmpregados = 700 + (qtdEmp - 20) * 29.98; // Diferença: 149.90/5 = 29.98
                } else { // 26-30
                    valorEmpregados = 849.90 + (qtdEmp - 25) * 60.02; // Diferença: 300.10/5 = 60.02
                }
            }
        } 
        else if (tipo_servico == '3') { // EPP - Empresa de Pequeno Porte
            if (faturamento == '5') precoBase = 1648.90;
            else if (faturamento == '6') precoBase = 199.90;
            else precoBase = 199.90;
            
            // Valor por empregado (aproximado)
            if (qtdEmp > 0) {
                valorEmpregados = qtdEmp * 34; // Similar ao ME
            }
        }
        
        var total = precoBase + valorEmpregados;
        total = Math.round(total * 100) / 100;
        return total.toFixed(2).replace('.', ',');
    }

    // Event listener para campos que calculam o orçamento
    $("#tipo_servico,#qtd_empregados,#faturamento").on('change', function() {
      var tipo_servico   = $('#tipo_servico').val();
      var qtd_empregados = $('#qtd_empregados').val();
      var faturamento    = $('#faturamento').val();

      // Validar se os campos obrigatórios estão preenchidos
      if (!tipo_servico || !qtd_empregados || !faturamento) {
        $("#preco_orcamento").html("0,00");
        $('#preco_orcamento_hidden').val("0.00");
        getDiff();
        return;
      }

      // Calcular preço localmente
      var valor_orcamento = calcularPrecoOrcamento(tipo_servico, qtd_empregados, faturamento);
      $("#preco_orcamento").html(valor_orcamento);
      $('#preco_orcamento_hidden').val(valor_orcamento.replace(",", "."));
      getDiff(); // Recalcular diferença

    });

    $('.toCalculate').on('keyup input', getDiff);

    function getDiff() {
      // Converter valor de contabilidade (remover máscara e converter)
      var valorContabilidadeStr = $('#valor_contabilidade').val().replace(/\./g, '').replace(',', '.') || '0';
      var num1 = parseFloat(valorContabilidadeStr) || 0;
      
      // Converter preço do orçamento
      var precoOrcamentoStr = $('#preco_orcamento_hidden').val() || '0';
      var num2 = parseFloat(precoOrcamentoStr) || 0;

      var calculo_diferenca = (num1 - num2);
      var calculo_x12       = calculo_diferenca * 12;

      // Formatar valores
      var diferenca = Math.abs(calculo_diferenca).toLocaleString('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });
      var diferenca_x12 = Math.abs(calculo_x12).toLocaleString('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });

      if (num1 > num2 && num2 > 0) {
        $('.diferenca').html("R$ " + diferenca + "/mês ou R$ " + diferenca_x12 + "/ano");
      } else {
        $('.diferenca').html("R$ 0,00/mês ou R$ 0,00/ano");
      }
    }

    $('.diferenca').html("R$ 0,00/mês ou R$ 0,00/ano");

    $('#btnSubmit').click(function() {
      $('#simulador-form').submit();
    });

    // Máscara de dinheiro brasileira usando jQuery Mask
    $('.simulador-money-mask').on('input', function() {
      var value = $(this).val().replace(/\D/g, '');
      if (value.length > 0) {
        value = (parseInt(value) / 100).toFixed(2) + '';
        value = value.replace(".", ",");
        value = value.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
        $(this).val(value);
      }
    });
});