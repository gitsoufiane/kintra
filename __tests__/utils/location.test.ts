import {
  getDistanceKm,
  formatDistance,
  formatApproximateDistance,
} from "@/lib/location";

describe("getDistanceKm", () => {
  it("returns 0 for same location", () => {
    const distance = getDistanceKm(40.7128, -74.006, 40.7128, -74.006);
    expect(distance).toBe(0);
  });

  it("calculates correct distance between two known points", () => {
    // New York to Los Angeles (approximately 3944 km)
    const distance = getDistanceKm(40.7128, -74.006, 34.0522, -118.2437);
    expect(distance).toBeGreaterThan(3900);
    expect(distance).toBeLessThan(4000);
  });

  it("calculates short distances correctly", () => {
    // Two points approximately 1 km apart
    // Using coordinates where 1 degree of latitude ≈ 111 km
    const distance = getDistanceKm(40.0, -74.0, 40.009, -74.0);
    expect(distance).toBeGreaterThan(0.9);
    expect(distance).toBeLessThan(1.1);
  });

  it("returns same distance regardless of direction", () => {
    const distance1 = getDistanceKm(40.7128, -74.006, 34.0522, -118.2437);
    const distance2 = getDistanceKm(34.0522, -118.2437, 40.7128, -74.006);
    expect(distance1).toBeCloseTo(distance2, 10);
  });
});

describe("formatDistance", () => {
  it("formats distances less than 1 km in meters", () => {
    expect(formatDistance(0.5)).toBe("500 m");
    expect(formatDistance(0.1)).toBe("100 m");
    expect(formatDistance(0.75)).toBe("750 m");
  });

  it("formats distances 1 km or more in kilometers", () => {
    expect(formatDistance(1)).toBe("1.0 km");
    expect(formatDistance(2.5)).toBe("2.5 km");
    expect(formatDistance(10)).toBe("10.0 km");
  });

  it("rounds meters to nearest integer", () => {
    expect(formatDistance(0.5678)).toBe("568 m");
  });

  it("formats kilometers to one decimal place", () => {
    expect(formatDistance(5.789)).toBe("5.8 km");
  });
});

describe("formatApproximateDistance", () => {
  it("returns '< 1 km' for distances under 1 km", () => {
    expect(formatApproximateDistance(0.5)).toBe("< 1 km");
    expect(formatApproximateDistance(0.9)).toBe("< 1 km");
  });

  it("returns '~1 km' for distances between 1 and 2 km", () => {
    expect(formatApproximateDistance(1.0)).toBe("~1 km");
    expect(formatApproximateDistance(1.5)).toBe("~1 km");
  });

  it("returns '~2 km' for distances between 2 and 3 km", () => {
    expect(formatApproximateDistance(2.0)).toBe("~2 km");
    expect(formatApproximateDistance(2.9)).toBe("~2 km");
  });

  it("returns '~3 km' for distances between 3 and 5 km", () => {
    expect(formatApproximateDistance(3.0)).toBe("~3 km");
    expect(formatApproximateDistance(4.9)).toBe("~3 km");
  });

  it("returns '~5 km' for distances between 5 and 7 km", () => {
    expect(formatApproximateDistance(5.0)).toBe("~5 km");
    expect(formatApproximateDistance(6.9)).toBe("~5 km");
  });

  it("returns '~8 km' for distances between 7 and 10 km", () => {
    expect(formatApproximateDistance(7.0)).toBe("~8 km");
    expect(formatApproximateDistance(9.9)).toBe("~8 km");
  });

  it("returns '~10 km' for distances between 10 and 15 km", () => {
    expect(formatApproximateDistance(10.0)).toBe("~10 km");
    expect(formatApproximateDistance(14.9)).toBe("~10 km");
  });

  it("returns '~15 km' for distances between 15 and 20 km", () => {
    expect(formatApproximateDistance(15.0)).toBe("~15 km");
    expect(formatApproximateDistance(19.9)).toBe("~15 km");
  });

  it("returns '~20 km' for distances between 20 and 30 km", () => {
    expect(formatApproximateDistance(20.0)).toBe("~20 km");
    expect(formatApproximateDistance(29.9)).toBe("~20 km");
  });

  it("returns '30+ km' for distances 30 km or more", () => {
    expect(formatApproximateDistance(30.0)).toBe("30+ km");
    expect(formatApproximateDistance(100)).toBe("30+ km");
  });
});
