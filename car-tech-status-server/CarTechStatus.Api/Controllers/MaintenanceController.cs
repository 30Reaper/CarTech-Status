using CarTechStatus.Api.Data;
using CarTechStatus.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using CarTechStatus.Api.DTOs;

namespace CarTechStatus.Api.Controllers;

[ApiController]
[Route("api/maintenance")]
[Authorize]
public class MaintenanceController : ControllerBase
{
    private readonly AppDbContext _context;

    public MaintenanceController(AppDbContext context)
    {
        _context = context;
    }

    private int? GetUserId()
    {
        var val = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(val)) return null;
        if (int.TryParse(val, out var id)) return id;
        return null;
    }

    [HttpGet("{carId}")]
    public async Task<IActionResult> GetByCar(int carId)
    {
        var userId = GetUserId();
        if (userId == null) return Unauthorized();

        var car = await _context.Cars
            .FirstOrDefaultAsync(c => c.Id == carId);

        if (car == null)
            return NotFound("Car not found");

        // allow mechanics to view any car
        if (car.UserId != userId && !User.IsInRole("mechanic"))
            return Forbid();

        var records = await _context.MaintenanceRecords
            .Where(r => r.CarId == carId)
            .OrderByDescending(r => r.Date)
            .ToListAsync();

        return Ok(records.Select(r => new MaintenanceResponseDto
        {
            Id = r.Id,
            CarId = r.CarId,
            Date = r.Date,
            Title = r.Title,
            Priority = r.Priority,
            Requested = r.Requested,
            Completed = r.Completed
        }));
    }

    [Authorize(Roles = "mechanic")]
    [HttpGet("requests")]
    public async Task<IActionResult> GetRequests()
    {
        var records = await _context.MaintenanceRecords
            .Where(r => r.Requested)
            .Include(r => r.Car)
            .OrderByDescending(r => r.Date)
            .ToListAsync();

        var result = records.Select(r => new
        {
            Id = r.Id,
            CarId = r.CarId,
            Date = r.Date,
            Title = r.Title,
            Priority = r.Priority,
            Requested = r.Requested,
            Completed = r.Completed,
            Car = new
            {
                Id = r.Car.Id,
                Brand = r.Car.Brand,
                Model = r.Car.Model,
                Year = r.Car.Year,
                Mileage = r.Car.Mileage,
                Vin = r.Car.Vin,
                LicensePlate = r.Car.LicensePlate,
                ImageUrl = r.Car.ImageUrl,
                UserId = r.Car.UserId
            }
        });

        return Ok(result);
    }

    [HttpPost("{carId}")]
    public async Task<IActionResult> Add(int carId, CreateMaintenanceDto dto)
    {
        var userId = GetUserId();
        if (userId == null) return Unauthorized();

        var car = await _context.Cars
            .FirstOrDefaultAsync(c => c.Id == carId && c.UserId == userId);

        if (car == null)
            return NotFound("Car not found");

        var record = new MaintenanceRecord
        {
            CarId = carId,
            Date = DateTime.UtcNow,
            Title = dto.Title,
            Priority = dto.Priority
        };

        _context.MaintenanceRecords.Add(record);
        await _context.SaveChangesAsync();

        return Ok(new MaintenanceResponseDto
        {
            Id = record.Id,
            CarId = record.CarId,
            Date = record.Date,
            Title = record.Title,
            Priority = record.Priority,
            Requested = record.Requested,
            Completed = record.Completed
        });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var userId = GetUserId();
        if (userId == null) return Unauthorized();

        var record = await _context.MaintenanceRecords
            .Include(r => r.Car)
            .FirstOrDefaultAsync(r => r.Id == id);

        if (record == null)
            return NotFound();

        if (record.Car.UserId != userId)
            return Forbid();

        if (record.Completed)
            return BadRequest("Cannot delete completed maintenance record");

        _context.MaintenanceRecords.Remove(record);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    [HttpPatch("{id}")]
    public async Task<IActionResult> Update(int id, UpdateMaintenanceDto dto)
    {
        var userId = GetUserId();
        if (userId == null) return Unauthorized();

        var record = await _context.MaintenanceRecords
            .Include(r => r.Car)
            .FirstOrDefaultAsync(r => r.Id == id);

        if (record == null)
            return NotFound();

        // allow mechanics to update records too
        if (record.Car.UserId != userId && !User.IsInRole("mechanic"))
            return Forbid();

        if (dto.Completed.HasValue)
            record.Completed = dto.Completed.Value;

        if (dto.Requested.HasValue)
            record.Requested = dto.Requested.Value;

        await _context.SaveChangesAsync();

        return Ok(new MaintenanceResponseDto
        {
            Id = record.Id,
            CarId = record.CarId,
            Date = record.Date,
            Title = record.Title,
            Priority = record.Priority,
            Requested = record.Requested,
            Completed = record.Completed
        });
    }
}
