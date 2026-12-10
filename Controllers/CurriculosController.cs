using ApiCurriculos.Models;
using ApiCurriculos.Services;
using Microsoft.AspNetCore.Mvc;

namespace ApiCurriculos.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CurriculosController : ControllerBase
    {
        private readonly ICurriculoService _service;

        public CurriculosController(ICurriculoService service)
        {
            _service = service;
        }

        [HttpPost("enviar")]
        public async Task<IActionResult> EnviarCurriculos([FromForm] IFormFileCollection arquivos)
        {
            if (arquivos == null || arquivos.Count == 0)
                return BadRequest(new { mensagem = "Nenhum arquivo enviado." });

            var resposta = await _service.SalvarCurriculosAsync(arquivos.ToList());
            return Ok(resposta);
        }

        [HttpGet("buscar")]
        public async Task<IActionResult> BuscarPalavras([FromQuery] string palavras)
        {
            if (string.IsNullOrWhiteSpace(palavras))
                return BadRequest(new { mensagem = "Digite pelo menos uma palavra-chave." });

            var resultado = await _service.BuscarPalavrasAsync(palavras);
            return Ok(resultado);
        }

        [HttpGet("listar")]
        public IActionResult ListarCurriculos()
        {
            return Ok(_service.ObterTodosCurriculos());
        }

        [HttpDelete("limpar")]
        public IActionResult LimparCurriculos()
        {
            _service.LimparCurriculos();
            return Ok(new { mensagem = "Todos os currículos foram removidos." });
        }

        [HttpPost("talentos/salvar")]
        public async Task<IActionResult> SalvarNoBancoTalentos([FromBody] SalvarTalentoDto dto)
        {
            if (dto.CurriculoId <= 0)
                return BadRequest(new { mensagem = "Id do Currículo Inválida." });

            var sucesso = await _service.SalvarNoBancoDeTalentosAsync(dto.CurriculoId, dto.Pontuacao);

            if (!sucesso)
                return BadRequest(new { mensagem = "Não foi possível salvar no Banco de Talentos." });

            return Ok(new { mensagem = "Currículo salvo no Banco de Talentos com sucesso." });
        }

        [HttpGet("talentos/listar")]
        public async Task<IActionResult> ListarTalentos()
        {
            var talentos = await _service.ListarTalentosAsync();
            return Ok(talentos);
        }

        [HttpGet("talentos/baixar/{talentoId}")]
        public async Task<IActionResult> BaixarTalento(int talentoId)
        {
            var bytesBaixar = await _service.BaixarTalentoAsync(talentoId);
            if(bytesBaixar == null)
                return NotFound(new {mensagem = "Arquivo não encontrado. "});

            return File(bytesBaixar, "application/octet-stream", $"talento_{talentoId}.pdf");
        }

        [HttpDelete("talentos/remover/{talentoId}")]
        public async Task<IActionResult> RemoverTalentosAsync(int talentoId)
        {
            var removido = await _service.RemoverTalentosAsync(talentoId);
            if(!removido)
                return NotFound(new {mensagem = "Currículo não encontrado no Banco de Talentos."});

            return Ok(new {mensagem = "Currículo removido do Banco de Talentos com sucesso !!!"});
        }
    }
}