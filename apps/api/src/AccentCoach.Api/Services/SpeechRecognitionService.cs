using Microsoft.CognitiveServices.Speech;
using Microsoft.CognitiveServices.Speech.Audio;
using Microsoft.CognitiveServices.Speech.PronunciationAssessment;

namespace AccentCoachApi.Services;

public sealed record WordScore(string Word, double Accuracy, string ErrorType);
public sealed record SpeechAssessment(string Transcript, double PronunciationScore, WordScore[] Words);

public sealed class SpeechRecognitionService(SpeechConfig config)
{
	// RecognizeOnceAsync stops at the first pause. Use a single short utterance in PCM WAV format.
	public async Task<SpeechAssessment?> AssessUtteranceAsync(
		string wavPath, string passage, CancellationToken cancellationToken = default)
	{
		ArgumentException.ThrowIfNullOrWhiteSpace(passage);
		cancellationToken.ThrowIfCancellationRequested();

		using var audio = AudioConfig.FromWavFileInput(wavPath);
		using var recognizer = new SpeechRecognizer(config, "en-US", audio);
		var assessment = new PronunciationAssessmentConfig(
			passage, GradingSystem.HundredMark, Granularity.Word, enableMiscue: true);
		assessment.ApplyTo(recognizer);

		var result = await recognizer.RecognizeOnceAsync().WaitAsync(cancellationToken);
		if (result.Reason == ResultReason.NoMatch)
		{
			return null;
		}

		if (result.Reason == ResultReason.Canceled)
		{
			var details = CancellationDetails.FromResult(result);
			throw new InvalidOperationException($"Azure Speech canceled recognition ({details.ErrorCode}).");
		}

		var scores = PronunciationAssessmentResult.FromResult(result);
		var words = scores.Words
			.Select(word => new WordScore(word.Word, word.AccuracyScore, word.ErrorType))
			.ToArray();

		return new SpeechAssessment(result.Text, scores.PronunciationScore, words);
	}
}
