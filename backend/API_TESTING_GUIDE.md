# API Testing Guide

Hướng dẫn test API cho Sports Court Management System.

## 🚀 Khởi động API

### 1. Chuẩn bị Database

```bash
# Tạo database
createdb cms_dev

# Chạy migrations
cd migrations
psql -d cms_dev -f 000_create_extensions.sql
psql -d cms_dev -f 001_create_base_tables.sql
psql -d cms_dev -f 002_create_functions_triggers.sql
psql -d cms_dev -f 003_seed_sample_data.sql
```

### 2. Khởi động Backend API

```bash
cd backend/CMS.API
dotnet restore
dotnet run
```

API sẽ chạy tại: `http://localhost:5002`
Swagger UI: `http://localhost:5002/swagger`

## 🧪 Test Scenarios

### Scenario 1: Quản lý Venue (Cụm sân)

#### 1.1 Tạo mới Venue

**Request:**
```bash
curl -X POST http://localhost:5002/api/venues \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Sân Pickleball Mỹ Đình",
    "address": "10 Đường Mỹ Đình, Nam Từ Liêm",
    "city": "Hà Nội",
    "district": "Nam Từ Liêm",
    "phone": "+84 24 9999 8888",
    "email": "mydinh@pickleball.vn",
    "latitude": 21.0285,
    "longitude": 105.7817,
    "description": "Cụm sân pickleball hiện đại tại khu vực Mỹ Đình",
    "openingTime": "06:00:00",
    "closingTime": "23:00:00"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Tạo cụm sân thành công",
  "data": {
    "id": "uuid",
    "name": "Sân Pickleball Mỹ Đình",
    ...
  }
}
```

#### 1.2 Lấy danh sách Venues theo thành phố

```bash
curl -X GET "http://localhost:5002/api/venues/by-city/H%C3%A0%20N%E1%BB%99i"
```

#### 1.3 Cập nhật Venue

```bash
curl -X PUT http://localhost:5002/api/venues/{venue_id} \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Sân Pickleball Mỹ Đình - Premium",
    "address": "10 Đường Mỹ Đình, Nam Từ Liêm",
    "city": "Hà Nội",
    "district": "Nam Từ Liêm",
    "phone": "+84 24 9999 8888",
    "email": "mydinh@pickleball.vn",
    "latitude": 21.0285,
    "longitude": 105.7817,
    "openingTime": "06:00:00",
    "closingTime": "23:00:00",
    "isActive": true
  }'
```

### Scenario 2: Quản lý Court (Sân)

#### 2.1 Tạo mới Courts cho Venue

```bash
# Tạo sân số 1
curl -X POST http://localhost:5002/api/courts \
  -H "Content-Type: application/json" \
  -d '{
    "venueId": "{venue_id}",
    "name": "Sân Pickleball số 1",
    "courtNumber": "01",
    "type": 1,
    "surface": 1,
    "hasLighting": true,
    "isIndoor": false,
    "maxPlayers": 4
  }'

# Tạo sân số 2
curl -X POST http://localhost:5002/api/courts \
  -H "Content-Type: application/json" \
  -d '{
    "venueId": "{venue_id}",
    "name": "Sân Pickleball số 2",
    "courtNumber": "02",
    "type": 1,
    "surface": 2,
    "hasLighting": true,
    "isIndoor": true,
    "maxPlayers": 4
  }'
```

#### 2.2 Lấy danh sách Courts theo Venue

```bash
curl -X GET http://localhost:5002/api/courts/by-venue/{venue_id}
```

#### 2.3 Kiểm tra Court trống

```bash
curl -X POST http://localhost:5002/api/courts/available \
  -H "Content-Type: application/json" \
  -d '{
    "venueId": "{venue_id}",
    "startTime": "2024-01-15T10:00:00Z",
    "endTime": "2024-01-15T12:00:00Z"
  }'
```

#### 2.4 Cập nhật trạng thái Court

```bash
# Chuyển sang trạng thái Maintenance
curl -X PATCH http://localhost:5002/api/courts/{court_id}/status \
  -H "Content-Type: application/json" \
  -d '3'
```

### Scenario 3: Quản lý Booking (Đặt sân)

#### 3.1 Tạo mới Booking

```bash
curl -X POST http://localhost:5002/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "courtId": "{court_id}",
    "userId": "{user_id}",
    "startTime": "2024-01-15T10:00:00Z",
    "endTime": "2024-01-15T12:00:00Z",
    "type": 1,
    "numberOfPlayers": 4,
    "notes": "Đặt sân cho buổi tập nhóm"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Tạo booking thành công",
  "data": {
    "id": "uuid",
    "status": 1,
    "totalAmount": 200000,
    "paidAmount": 0,
    "remainingAmount": 200000,
    ...
  }
}
```

#### 3.2 Xác nhận Booking

```bash
curl -X POST http://localhost:5002/api/bookings/{booking_id}/confirm
```

#### 3.3 Lấy danh sách Bookings của User

```bash
curl -X GET "http://localhost:5002/api/bookings?userId={user_id}"
```

#### 3.4 Lấy Bookings sắp tới

```bash
curl -X GET http://localhost:5002/api/bookings/upcoming/{user_id}
```

#### 3.5 Cập nhật Booking

```bash
curl -X PUT http://localhost:5002/api/bookings/{booking_id} \
  -H "Content-Type: application/json" \
  -d '{
    "startTime": "2024-01-15T11:00:00Z",
    "endTime": "2024-01-15T13:00:00Z",
    "numberOfPlayers": 4,
    "notes": "Đổi giờ sang 11:00"
  }'
```

#### 3.6 Hủy Booking

```bash
curl -X POST http://localhost:5002/api/bookings/{booking_id}/cancel \
  -H "Content-Type: application/json" \
  -d '{
    "reason": "Có việc đột xuất không thể tham gia"
  }'
```

#### 3.7 Hoàn thành Booking

```bash
curl -X POST http://localhost:5002/api/bookings/{booking_id}/complete
```

### Scenario 4: Test Error Cases

#### 4.1 Booking trùng lịch

```bash
# Tạo booking đầu tiên
curl -X POST http://localhost:5002/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "courtId": "{court_id}",
    "userId": "{user_id}",
    "startTime": "2024-01-16T10:00:00Z",
    "endTime": "2024-01-16T12:00:00Z",
    "type": 1,
    "numberOfPlayers": 4
  }'

# Tạo booking thứ hai trùng giờ (should fail)
curl -X POST http://localhost:5002/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "courtId": "{court_id}",
    "userId": "{user_id}",
    "startTime": "2024-01-16T11:00:00Z",
    "endTime": "2024-01-16T13:00:00Z",
    "type": 1,
    "numberOfPlayers": 4
  }'
```

**Expected Response:**
```json
{
  "success": false,
  "message": "Sân đã được đặt trong khung giờ này"
}
```

#### 4.2 Booking trong quá khứ

```bash
curl -X POST http://localhost:5002/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "courtId": "{court_id}",
    "userId": "{user_id}",
    "startTime": "2023-01-01T10:00:00Z",
    "endTime": "2023-01-01T12:00:00Z",
    "type": 1,
    "numberOfPlayers": 4
  }'
```

**Expected Response:**
```json
{
  "success": false,
  "message": "Không thể đặt sân trong quá khứ"
}
```

#### 4.3 Court đang bảo trì

```bash
# Chuyển court sang trạng thái Maintenance
curl -X PATCH http://localhost:5002/api/courts/{court_id}/status \
  -H "Content-Type: application/json" \
  -d '3'

# Thử booking (should fail)
curl -X POST http://localhost:5002/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "courtId": "{court_id}",
    "userId": "{user_id}",
    "startTime": "2024-01-17T10:00:00Z",
    "endTime": "2024-01-17T12:00:00Z",
    "type": 1,
    "numberOfPlayers": 4
  }'
```

## 🔍 Testing with Postman

### Import Collection

1. Mở Postman
2. Click **Import**
3. Paste Swagger URL: `http://localhost:5002/swagger/v1/swagger.json`
4. Click **Import**

### Environment Variables

Tạo environment với các variables:

```json
{
  "base_url": "http://localhost:5002",
  "venue_id": "{{venue_id}}",
  "court_id": "{{court_id}}",
  "user_id": "{{user_id}}",
  "booking_id": "{{booking_id}}"
}
```

### Test Collection Order

1. **Venues**
   - Create Venue → Save `venue_id`
   - Get Venues
   - Get Venue by City

2. **Courts**
   - Create Court → Save `court_id`
   - Get Courts by Venue
   - Check Available Courts

3. **Bookings**
   - Create Booking → Save `booking_id`
   - Confirm Booking
   - Get Booking Details
   - Update Booking
   - Cancel Booking

## 🧪 Automated Testing

### Integration Tests

```bash
cd backend/CMS.Tests
dotnet test
```

### Test Coverage

```bash
dotnet test /p:CollectCoverage=true /p:CoverletOutputFormat=lcov
```

## 📊 Performance Testing

### Load Testing with Apache Bench

```bash
# Test GET /api/venues
ab -n 1000 -c 10 http://localhost:5002/api/venues

# Test POST /api/bookings
ab -n 100 -c 5 -p booking.json -T application/json http://localhost:5002/api/bookings
```

### Expected Performance

- **GET requests**: < 100ms
- **POST/PUT requests**: < 200ms
- **Complex queries**: < 500ms

## ✅ Validation Checklist

- [ ] Tất cả endpoints trả về đúng status code
- [ ] Response format nhất quán (ApiResponse wrapper)
- [ ] Error messages tiếng Việt rõ ràng
- [ ] Validation hoạt động đúng (dates, overlaps, etc.)
- [ ] Soft delete không trả về deleted records
- [ ] Timestamps được tự động cập nhật
- [ ] Court status thay đổi theo booking lifecycle

## 🐛 Common Issues

### Issue 1: Database Connection Failed

```
Error: Could not connect to database
```

**Solution:**
- Kiểm tra PostgreSQL đang chạy: `pg_isready`
- Kiểm tra connection string trong `appsettings.json`

### Issue 2: Migration Failed

```
Error: Database migration failed
```

**Solution:**
```bash
# Reset database
dropdb cms_dev
createdb cms_dev

# Re-run migrations
cd migrations
psql -d cms_dev -f 000_create_extensions.sql
```

### Issue 3: Port Already in Use

```
Error: Port 5000 is already in use
```

**Solution:**
```bash
# Change port in launchSettings.json
# Or kill process using port 5000
lsof -ti:5000 | xargs kill -9
```

## 📚 Additional Resources

- **Swagger UI**: http://localhost:5002/swagger
- **API Documentation**: `/backend/API_DOCUMENTATION.md`
- **Health Check**: http://localhost:5002/health
