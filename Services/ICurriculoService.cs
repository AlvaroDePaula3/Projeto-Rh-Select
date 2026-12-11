using ApiCurriculos.Models;

namespace ApiCurriculos.Services
{
    public interface ICurriculoService
    {
        Task<UploadRespostaDto> SalvarCurriculosAsync(List<IFormFile> arquivos);
        Task<ResultadoBuscaDto> BuscarPalavrasAsync(string palavras);
        List<CurriculoDto> ObterTodosCurriculos();
        void LimparCurriculos();

        Task<bool> SalvarNoBancoDeTalentosAsync(int curriculoId, int pontuacao);
        Task<List<TalentoDto>> ListarTalentosAsync();

        Task<byte[]?> BaixarTalentoAsync(int talentoId);
        Task<bool> RemoverTalentosAsync(int talentoId);
    }
}