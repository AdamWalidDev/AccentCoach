
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Builder;

namespace AccentCoachApi.Endpoints;

public static class RecordingsEndpoints
{
	public static void MapRecordingsEndpoints(this WebApplication app)
	{
		app.MapPost("/recordings", (IFormFile? audio, [FromForm] string passage) =>
		{
			if (audio is null || audio.Length == 0)
			{
				return Results.BadRequest("Please provide a valid audio file.");
			}

			return Results.Ok(new
			{
				message = "Audio file received successfully.",
				bytes = audio.Length
			});
		});
	}
}
