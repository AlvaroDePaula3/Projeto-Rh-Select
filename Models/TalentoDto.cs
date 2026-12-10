namespace ApiCurriculos.Models
{
    public class TalentoDto
    {
        public int Id { get; set; }
        public string NomeArquivo { get; set; } = string.Empty;
        public string CaminhoArquivo { get; set; } = string.Empty;
        public int Pontuacao { get; set; }
        public DateTime DataSalvamento { get; set; }
    }
}