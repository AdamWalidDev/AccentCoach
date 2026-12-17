using Microsoft.AspNetCore.Mvc;

namespace AccentCoachApi.Endpoints;

public static class RecordingsEndpoints
{
	public static void MapRecordingsEndpoints(this WebApplication app)
	{
		var recordingsRoot = Path.Combine(app.Environment.ContentRootPath, "Recordings");

		app.MapPost("/recordings", async (IFormFile? audio, [FromForm] string? passage, CancellationToken cancellationToken) =>
		{
			if (audio is null || audio.Length == 0)
			{
				return Results.BadRequest("Please provide a valid audio file.");
			}

			if (string.IsNullOrWhiteSpace(passage))
			{
				return Results.BadRequest("Please provide the passage text.");
			}

			var recordingId = Guid.NewGuid().ToString();
			var recordingFolder = Path.Combine(recordingsRoot, recordingId);
			var pendingFolder = recordingFolder + ".pending";

			// Only make the recording available once both files have been written.
			Directory.CreateDirectory(pendingFolder);
			try
			{
				var audioPath = Path.Combine(pendingFolder, GetAudioFileName(audio.ContentType));
				await using (var stream = File.Create(audioPath))
				{
					await audio.CopyToAsync(stream, cancellationToken);
				}

				var passagePath = Path.Combine(pendingFolder, "passage.txt");
				await File.WriteAllTextAsync(passagePath, passage, cancellationToken);
				Directory.Move(pendingFolder, recordingFolder);
			}
			catch
			{
				Directory.Delete(pendingFolder, recursive: true);
				throw;
			}

			return Results.Ok(new
			{
				message = "Recording and passage saved successfully.",
				recordingId,
				bytes = audio.Length
			});
		});
	}

	private static string GetAudioFileName(string contentType)
	{
		// MediaRecorder can include codec parameters, e.g. audio/webm;codecs=opus.
		return contentType.Split(';', 2)[0].Trim().ToLowerInvariant() switch
		{
			"audio/webm" => "audio.webm",
			"audio/mp4" => "audio.m4a",
			"audio/ogg" => "audio.ogg",
			"audio/wav" or "audio/x-wav" => "audio.wav",
			"audio/mpeg" => "audio.mp3",
			_ => "audio.bin"
		};
	}
}
