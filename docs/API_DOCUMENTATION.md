# API Documentation - CMS

REST API endpoints cho Sports Court Management System.

## Base URL

```
Development: http://localhost:5002/api
Production: https://api.cms.vn/api
```

## Authentication

**Planned**: JWT Bearer Token
```
Authorization: Bearer {token}
```

## Response Format

Tất cả API responses sử dụng format chuẩn:

```json
{
  "success": true,
  "message": "Optional message",
  "data": { ... },
  "errors": ["Optional error list"]
}
```

## Common HTTP Status Codes

- `200 OK` - Request thành công
- `201 Created` - Resource được tạo thành công
- `400 Bad Request` - Request không hợp lệ
- `404 Not Found` - Resource không tồn tại
- `500 Internal Server Error` - Lỗi server

---

## 📍 Venues API

### GET /api/venues
Lấy danh sách tất cả các cụm sân.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Sân Pickleball Hà Nội Central",
      "address": "123 Đường Láng, Đống Đa",
      "city": "Hà Nội",
      "district": "Đống Đa",
      "phone": "+84 24 1234 5678",
      "email": "hanoi@pickleball.vn",
      "latitude": 21.0278,
      "longitude": 105.8342,
      "openingTime": "06:00:00",
      "closingTime": "22:00:00",
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

### GET /api/venues/by-city/{city}
Lấy danh sách cụm sân theo thành phố.

**Parameters:**
- `city` (path, required) - Tên thành phố (Hà Nội hoặc Thành phố Hồ Chí Minh)

### GET /api/venues/active
Lấy danh sách cụm sân đang hoạt động.

### GET /api/venues/{id}
Lấy thông tin chi tiết một cụm sân.

**Parameters:**
- `id` (path, required) - ID của venue

### GET /api/venues/{id}/with-courts
Lấy thông tin cụm sân kèm danh sách sân.

### POST /api/venues
Tạo mới một cụm sân.

**Request Body:**
```json
{
  "name": "Sân Pickleball Hà Nội Central",
  "address": "123 Đường Láng, Đống Đa",
  "city": "Hà Nội",
  "district": "Đống Đa",
  "phone": "+84 24 1234 5678",
  "email": "hanoi@pickleball.vn",
  "latitude": 21.0278,
  "longitude": 105.8342,
  "openingTime": "06:00:00",
  "closingTime": "22:00:00"
}
```

### PUT /api/venues/{id}
Cập nhật thông tin cụm sân.

**Parameters:**
- `id` (path, required) - ID của venue

**Request Body:**
```json
{
  "name": "Sân Pickleball Hà Nội Central",
  "address": "123 Đường Láng, Đống Đa",
  "city": "Hà Nội",
  "district": "Đống Đa",
  "phone": "+84 24 1234 5678",
  "email": "hanoi@pickleball.vn",
  "latitude": 21.0278,
  "longitude": 105.8342,
  "openingTime": "06:00:00",
  "closingTime": "22:00:00",
  "isActive": true
}
```

### DELETE /api/venues/{id}
Xóa cụm sân (soft delete).

**Parameters:**
- `id` (path, required) - ID của venue

---

## 🏸 Courts API

### GET /api/courts
Lấy danh sách tất cả các sân.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "venueId": "uuid",
      "venueName": "Sân Pickleball Hà Nội Central",
      "name": "Sân số 1",
      "courtNumber": "01",
      "type": 1,
      "surface": 1,
      "status": 1,
      "hasLighting": true,
      "isIndoor": false,
      "maxPlayers": 4,
      "features": "{...}",
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

**Enums:**
- **CourtType**: 1 = Pickleball, 2 = Tennis
- **SurfaceType**: 1 = Indoor, 2 = Outdoor, 3 = Covered
- **CourtStatus**: 1 = Available, 2 = Occupied, 3 = Maintenance, 4 = Reserved

### GET /api/courts/by-venue/{venueId}
Lấy danh sách sân theo cụm sân.

**Parameters:**
- `venueId` (path, required) - ID của venue

### POST /api/courts/available
Kiểm tra sân trống trong khoảng thời gian.

**Request Body:**
```json
{
  "venueId": "uuid",
  "startTime": "2024-01-15T10:00:00Z",
  "endTime": "2024-01-15T12:00:00Z"
}
```

### GET /api/courts/by-status/{status}
Lấy danh sách sân theo trạng thái.

**Parameters:**
- `status` (path, required) - CourtStatus (1-4)

### GET /api/courts/{id}
Lấy thông tin chi tiết một sân.

### POST /api/courts
Tạo mới một sân.

**Request Body:**
```json
{
  "venueId": "uuid",
  "name": "Sân số 1",
  "courtNumber": "01",
  "type": 1,
  "surface": 1,
  "hasLighting": true,
  "isIndoor": false,
  "maxPlayers": 4,
  "features": "{...}"
}
```

### PUT /api/courts/{id}
Cập nhật thông tin sân.

### PATCH /api/courts/{id}/status
Cập nhật trạng thái sân.

**Request Body:**
```json
1
```
(Giá trị CourtStatus: 1-4)

### DELETE /api/courts/{id}
Xóa sân (soft delete).

---

## 📅 Bookings API

### GET /api/bookings
Lấy danh sách booking với bộ lọc.

**Query Parameters:**
- `courtId` (optional) - UUID của sân
- `userId` (optional) - UUID của user
- `startDate` (optional) - Ngày bắt đầu
- `endDate` (optional) - Ngày kết thúc
- `status` (optional) - BookingStatus
- `pageNumber` (optional, default: 1)
- `pageSize` (optional, default: 20)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "courtId": "uuid",
      "courtName": "Sân số 1",
      "venueName": "Sân Pickleball Hà Nội Central",
      "userId": "uuid",
      "userName": "Nguyễn Văn A",
      "startTime": "2024-01-15T10:00:00Z",
      "endTime": "2024-01-15T12:00:00Z",
      "status": 2,
      "type": 1,
      "totalAmount": 200000,
      "paidAmount": 200000,
      "remainingAmount": 0,
      "numberOfPlayers": 4,
      "isRecurring": false,
      "createdAt": "2024-01-14T15:00:00Z"
    }
  ]
}
```

**Enums:**
- **BookingStatus**: 1 = Pending, 2 = Confirmed, 3 = Completed, 4 = Cancelled, 5 = NoShow
- **BookingType**: 1 = Single, 2 = Recurring, 3 = Group

### GET /api/bookings/upcoming/{userId}
Lấy booking sắp tới của user.

**Parameters:**
- `userId` (path, required) - ID của user

### GET /api/bookings/{id}
Lấy thông tin chi tiết một booking.

### POST /api/bookings
Tạo mới một booking.

**Request Body:**
```json
{
  "courtId": "uuid",
  "userId": "uuid",
  "startTime": "2024-01-15T10:00:00Z",
  "endTime": "2024-01-15T12:00:00Z",
  "type": 1,
  "numberOfPlayers": 4,
  "notes": "Ghi chú",
  "isRecurring": false,
  "recurrencePattern": null
}
```

**Validation:**
- Thời gian kết thúc phải sau thời gian bắt đầu
- Không được đặt sân trong quá khứ
- Sân không được trùng lịch
- Sân không trong trạng thái bảo trì

### PUT /api/bookings/{id}
Cập nhật thông tin booking.

**Request Body:**
```json
{
  "startTime": "2024-01-15T10:00:00Z",
  "endTime": "2024-01-15T12:00:00Z",
  "numberOfPlayers": 4,
  "notes": "Ghi chú cập nhật"
}
```

### POST /api/bookings/{id}/confirm
Xác nhận booking.

**Parameters:**
- `id` (path, required) - ID của booking

### POST /api/bookings/{id}/cancel
Hủy booking.

**Request Body:**
```json
{
  "reason": "Lý do hủy"
}
```

### POST /api/bookings/{id}/complete
Hoàn thành booking.

---

## 🏥 Health Check

### GET /health
Kiểm tra trạng thái server và database.

**Response:**
```json
{
  "status": "Healthy",
  "timestamp": "2024-01-15T10:00:00Z",
  "version": "1.0.0"
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Thời gian kết thúc phải sau thời gian bắt đầu",
  "errors": [
    "StartTime must be less than EndTime"
  ]
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Không tìm thấy booking"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Có lỗi xảy ra khi tạo booking",
  "errors": ["Internal server error details"]
}
```

---

## Testing with Swagger

Truy cập Swagger UI tại:
```
http://localhost:5002/swagger
```

Swagger cung cấp:
- Interactive API documentation
- Try-it-out functionality
- Request/Response examples
- Schema definitions

---

## Rate Limiting (Planned)

```
100 requests per minute per IP
1000 requests per hour per user
```

---

## Versioning

Current version: `v1`

API versioning through URL path:
```
/api/v1/venues
/api/v2/venues (future)
```

---

## Additional Resources

- **Postman Collection**: `/docs/CMS_API.postman_collection.json`
- **OpenAPI Spec**: `/swagger/v1/swagger.json`
- **Source Code**: `/backend/CMS.API/Controllers/`
