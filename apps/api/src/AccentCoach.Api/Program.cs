using AccentCoachApi.Endpoints;
using AccentCoachApi.Services;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.CognitiveServices.Speech;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddOpenApi();
builder.Services.AddAntiforgery();

// Load the credentials only when speech recognition is requested.
builder.Services.AddScoped<SpeechConfig>(services =>
{
	var configuration = services.GetRequiredService<IConfiguration>();
	var key = configuration["AzureSpeech:Key"];
	var region = configuration["AzureSpeech:Region"];
	if (string.IsNullOrWhiteSpace(key) || string.IsNullOrWhiteSpace(region))
	{
		throw new InvalidOperationException("Set AzureSpeech:Key and AzureSpeech:Region before using speech recognition.");
	}

	return SpeechConfig.FromSubscription(key, region);
});
builder.Services.AddScoped<SpeechRecognitionService>();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
	app.MapOpenApi();
}

app.UseHttpsRedirection();
app.UseAntiforgery();

app.MapGet("/antiforgery-token", (IAntiforgery antiforgery, HttpContext context) =>
{
	var tokens = antiforgery.GetAndStoreTokens(context);
	return Results.Ok(new { token = tokens.RequestToken });
});

app.MapRecordingsEndpoints();

app.Run();
