using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CarTechStatus.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddMaintenanceFlags : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "Completed",
                table: "MaintenanceRecords",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<bool>(
                name: "Requested",
                table: "MaintenanceRecords",
                type: "bit",
                nullable: false,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Completed",
                table: "MaintenanceRecords");

            migrationBuilder.DropColumn(
                name: "Requested",
                table: "MaintenanceRecords");
        }
    }
}
