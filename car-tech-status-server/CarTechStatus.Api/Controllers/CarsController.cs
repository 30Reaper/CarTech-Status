using CarTechStatus.Api.Data;
using CarTechStatus.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using CarTechStatus.Api.DTOs;

namespace CarTechStatus.Api.Controllers;

[ApiController]
[Route("api/cars")]
[Authorize]
public class CarsController : ControllerBase
{
    private readonly AppDbContext _context;

    public CarsController(AppDbContext context)
    {
        _context = context;
    }

    private int GetUserId()
    {
        return int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    }

    [HttpGet]
    public async Task<IActionResult> GetMyCars()
    {
        var userId = GetUserId();
        var cars = await _context.Cars
            .Where(c => c.UserId == userId)
            .ToListAsync();

        return Ok(cars.Select(c => new CarResponseDto
        {
            Id = c.Id,
            Brand = c.Brand,
            Model = c.Model,
            Year = c.Year,
            Mileage = c.Mileage,
            Vin = c.Vin,
            LicensePlate = c.LicensePlate,
            ImageUrl = c.ImageUrl,
            UserId = c.UserId
        }));
        ;
    }

    [HttpPost]
    public async Task<IActionResult> AddCar(CreateCarDto dto)
    {
        var car = new Car
        {
            Brand = dto.Brand,
            Model = dto.Model,
            Year = dto.Year,
            Mileage = dto.Mileage,
            Vin = dto.Vin,
            LicensePlate = dto.LicensePlate,
            ImageUrl = dto.ImageUrl,
            UserId = GetUserId()
        };

        _context.Cars.Add(car);
        await _context.SaveChangesAsync();

        return Ok(new CarResponseDto
        {
            Id = car.Id,
            Brand = car.Brand,
            Model = car.Model,
            Year = car.Year,
            Mileage = car.Mileage,
            Vin = car.Vin,
            LicensePlate = car.LicensePlate,
            ImageUrl = car.ImageUrl,
            UserId = car.UserId
        });
    }


    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteCar(int id)
    {
        var userId = GetUserId();
        var car = await _context.Cars
            .FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId);

        if (car == null)
            return NotFound();

        _context.Cars.Remove(car);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    [Authorize(Roles = "mechanic")]
    [HttpGet("all")]
    public async Task<IActionResult> GetAllCars()
    {
        var cars = await _context.Cars.ToListAsync();

        return Ok(cars.Select(c => new CarResponseDto
        {
            Id = c.Id,
            Brand = c.Brand,
            Model = c.Model,
            Year = c.Year,
            Mileage = c.Mileage,
            Vin = c.Vin,
            LicensePlate = c.LicensePlate,
            ImageUrl = c.ImageUrl,
            UserId = c.UserId
        }));
    }
}
