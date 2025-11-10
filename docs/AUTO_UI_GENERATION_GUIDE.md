# TỰ ĐỘNG HÓA CHUYỂN ĐỔI UI
# From Mockups to Production UI - Automated
## Hệ thống Quản lý Cụm Sân Thể thao

---

**Version:** 1.0
**Created:** 10/11/2025
**Purpose:** Tự động hóa 80-90% công việc design
**Target:** Từ ASCII mockups → Code/Figma tự động

---

## 📋 MỤC LỤC

1. [Tổng quan Solutions](#1-tổng-quan)
2. [AI Design Tools](#2-ai-design-tools)
3. [Mockup to Code](#3-mockup-to-code)
4. [Mockup to Figma](#4-mockup-to-figma)
5. [Code Generation](#5-code-generation)
6. [Workflow Tự động](#6-workflow-tự-động)
7. [Setup Guide](#7-setup-guide)
8. [Cost Analysis](#8-cost-analysis)

---

## 1. TỔNG QUAN

### 🎯 Mục tiêu

**Thay vì:**
- ❌ Vẽ tay 177 screens trong Figma (10 tuần)
- ❌ Code tay tất cả components (16 tuần)

**Làm:**
- ✅ AI generate 80% → Con người polish 20%
- ✅ Thời gian: 2-3 tuần thay vì 10 tuần
- ✅ Tiết kiệm: 70-80% effort

### 🔧 3 Approaches

**Option 1: AI Design Tools (KHUYẾN NGHỊ)**
```
Input: Text description + Reference mockup
AI: Generate Figma/Code
Output: Production-ready UI
Tools: v0.dev, Galileo AI, Uizard
Time: 2-3 tuần
Cost: $20-50/tháng hoặc FREE
```

**Option 2: Direct Code Generation**
```
Input: ASCII mockup + Design system
AI: Generate React/Flutter code
Output: Working components
Tools: GitHub Copilot, Cursor AI, Claude Code
Time: 3-4 tuần
Cost: $20/tháng (Copilot)
```

**Option 3: Hybrid (AI + Human)**
```
Input: Mockups
AI: Generate base UI (80%)
Human: Polish & refine (20%)
Output: High-quality production UI
Time: 4-5 tuần
Cost: $50-100/tháng
```

---

## 2. AI DESIGN TOOLS

### 🌟 KHUYẾN NGHỊ: v0.dev by Vercel

**Tại sao chọn v0.dev:**
- ✅ FREE (với giới hạn)
- ✅ Generate React components
- ✅ Tailwind CSS (giống design system)
- ✅ Copy-paste code ngay
- ✅ Preview real-time
- ✅ Export to Next.js project

**Cách sử dụng:**

**BƯỚC 1: Chuẩn bị prompt**
```
Từ mockup của bạn:
UI_MOCKUPS_MODULE1_COURT_MANAGEMENT.md → Screen 1: Court List

Tạo prompt:
"Create an admin dashboard screen for court management with:

1. Top navbar:
   - Left: Hamburger menu + Logo "SPORTCOURT"
   - Right: Bell icon (3 notifications) + User avatar "Admin"

2. Page header:
   - Title: "🎾 QUẢN LÝ SÂN" (Vietnamese)
   - Action button: "+ Thêm sân mới" (Primary blue)
   - Filters: Dropdown "Tất cả loại", "Tất cả trạng thái"

3. Stats cards (4 cards in row):
   Card 1: Icon 🎾, Number "8", Label "Tổng sân"
   Card 2: Icon ✅, Number "6", Label "Sẵn sàng"
   Card 3: Icon 🔴, Number "2", Label "Đang bảo trì"
   Card 4: Progress "78%", Label "Công suất trung bình"

4. Data table with columns:
   - Checkbox | Tên | Loại sân | Mặt sân | Trạng thái | Giá/giờ | Công suất | Actions
   - 8 rows of sample data (Vietnamese names)
   - Pagination: "1-8 / 8 sân"

5. Style:
   - Primary color: #1E40AF (blue)
   - Success: #10B981 (green)
   - Fonts: Inter for English, proper Vietnamese support
   - 8px spacing grid
   - Material Design 3 components
   - Shadow: subtle elevation

6. Vietnamese labels throughout
7. Responsive: Desktop 1920px
8. Export as React + Tailwind CSS"
```

**BƯỚC 2: Generate**
```
1. Vào https://v0.dev
2. Paste prompt
3. Click "Generate"
4. Đợi 30-60 giây
5. Review kết quả
```

**BƯỚC 3: Refine**
```
Nếu không đúng, refine:
"Change stats cards to show:
- Card 1: Tennis racket icon, number 8, label 'Tổng sân'
- Use Tailwind color blue-600 instead
- Add Vietnamese font: font-['Inter','Noto_Sans']"

Generate lại → Better result
```

**BƯỚC 4: Export Code**
```
1. Click "Code" tab
2. Copy React component
3. Paste vào project: src/components/CourtList.tsx
4. npm install dependencies
5. npm run dev → Preview
```

**Cost:**
- Free: 10 generations/ngày
- Pro: $20/tháng - Unlimited

---

### 🎨 Option 2: Galileo AI (Figma Plugin)

**Đặc biệt cho Figma:**
- ✅ Generate trực tiếp trong Figma
- ✅ Editable designs (không phải code)
- ✅ Vietnamese text support
- ✅ High-quality UI

**Workflow:**

```
1. Install: Figma → Plugins → Galileo AI

2. Open Galileo trong Figma

3. Input prompt (giống v0.dev):
   "Admin dashboard court management screen with stats cards,
    data table, Vietnamese labels..."

4. Click Generate

5. Kết quả xuất hiện trong Figma:
   - Fully editable layers
   - Components auto-created
   - Proper hierarchy
   - Vietnamese text

6. Customize:
   - Change colors
   - Adjust spacing
   - Replace text
   - Add interactions

7. Done! ✅
```

**Cost:**
- Free trial: 5 generations
- Pro: $20/tháng - 100 generations
- Team: $50/tháng - Unlimited

---

### 🚀 Option 3: Uizard (Screenshot to UI)

**Đặc biệt: Scan mockup image → UI**

```
Workflow:

1. Chuyển ASCII mockup thành image:
   - Screenshot mockup từ VS Code
   - Hoặc render ASCII sang PNG

2. Upload to Uizard.io

3. AI scan & convert:
   - Detect layout structure
   - Identify components (buttons, cards, tables)
   - Generate editable UI

4. Edit & Export:
   - Edit in Uizard editor
   - Export to Figma
   - Export to HTML/CSS
   - Export to React
```

**Cost:** $12-39/tháng

---

## 3. MOCKUP TO CODE (Direct)

### 🔥 GitHub Copilot + Cursor AI

**Workflow TỰ ĐỘNG HOÀN TOÀN:**

**Setup:**
```bash
# 1. Install Cursor AI (VS Code fork with AI)
# Download: https://cursor.sh

# 2. Enable Copilot in Cursor
# Settings → Extensions → GitHub Copilot

# 3. Clone project
git clone <your-repo>
cd CMS
npm install
```

**Generate Component:**

**Input to AI:**
```typescript
// File: src/components/CourtList.tsx
// Paste mockup vào comment:

/**
 * Generate React component for Court Management List screen
 *
 * Layout từ mockup:
 * - Navbar: Logo left, Bell + User right
 * - Page title: "🎾 QUẢN LÝ SÂN" + Button "+ Thêm sân mới"
 * - Stats: 4 cards (Tổng 8, Sẵn sàng 6, Bảo trì 2, Công suất 78%)
 * - Table: 8 courts với columns [Tên, Loại, Mặt sân, Trạng thái, Giá, Công suất, Actions]
 *
 * Stack: React + TypeScript + Tailwind CSS
 * Vietnamese labels
 * Responsive
 */

// Copilot sẽ TỰ ĐỘNG generate full component ↓
```

**AI Output (tự động):**
```typescript
import React from 'react';

export default function CourtList() {
  const stats = [
    { icon: '🎾', value: 8, label: 'Tổng sân' },
    { icon: '✅', value: 6, label: 'Sẵn sàng' },
    // ... AI tự generate
  ];

  const courts = [
    { id: 1, name: 'Sân 1', type: 'Pickleball', surface: 'Indoor', ... },
    // ... AI tự generate 8 rows
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar - AI generated */}
      <nav className="bg-white shadow">...</nav>

      {/* Stats Cards - AI generated */}
      <div className="grid grid-cols-4 gap-6 p-6">
        {stats.map(stat => (...))}
      </div>

      {/* Table - AI generated */}
      <div className="bg-white rounded-lg shadow">...</div>
    </div>
  );
}
```

**Time:** 5-10 phút/screen với AI assistance!

---

### 🤖 Claude Code (Anthropic)

**Sử dụng conversation này:**

```bash
Prompt trong Claude Code:

"Đọc file docs/UI_MOCKUPS_MODULE1_COURT_MANAGEMENT.md
Screen ## 1. COURT LIST SCREEN

Generate React component với:
- Tailwind CSS
- TypeScript
- Vietnamese labels
- Responsive
- Material Design 3 style

File: src/components/admin/CourtList.tsx"

→ Claude sẽ TỰ ĐỘNG generate full code
→ Review → Chạy thử → Done!
```

---

## 4. MOCKUP TO FIGMA (Automated)

### 🎨 Figma AI Plugins

**Plugin 1: Magician (AI Design Assistant)**

```
Workflow:

1. Install: Figma → Plugins → Magician

2. Trong Figma:
   - Create frame 1920×1080
   - Run plugin: Magician

3. Prompt:
   "Generate admin dashboard for court management with:
    - Top navbar
    - 4 stat cards showing court metrics
    - Data table with 8 rows
    - Vietnamese text: 'Quản lý sân', 'Tổng sân'
    - Blue #1E40AF theme"

4. Click "Generate"

5. AI tạo layout trong Figma:
   - Frames
   - Components
   - Text (Vietnamese)
   - Colors
   - Spacing

6. Edit & refine

Cost: $15/tháng
```

**Plugin 2: Autoflow (AI Wireframe)**

```
1. Install: Autoflow in Figma

2. Draw rough wireframe (boxes & text)
   ┌──────┐  ┌──────┐
   │ Card │  │ Card │
   └──────┘  └──────┘

3. Select wireframe

4. Run Autoflow → "Convert to high-fidelity"

5. AI converts:
   - Boxes → Proper cards with shadows
   - Text → Styled typography
   - Layout → Auto layout
   - Colors → Design system colors

Cost: FREE
```

---

## 5. CODE GENERATION (No Design Needed)

### ⚡ FASTEST: v0.dev → Code → Deploy

**Complete Workflow:**

```bash
# BƯỚC 1: Generate với v0.dev (5 phút)

Prompt:
"Create Next.js page for court management list.
Use mockup structure from:
[Paste entire Court List mockup here]

Tech stack:
- Next.js 14 + TypeScript
- Tailwind CSS
- Shadcn/ui components
- Vietnamese labels
- Responsive

Include:
- Navbar, Stats cards, Data table, Pagination"

→ v0.dev generates full code
→ Preview in browser
→ Looks good? → Export code

# BƯỚC 2: Download code (1 phút)
- Click "Code" → "Download"
- Nhận file .zip với full Next.js project

# BƯỚC 3: Run local (2 phút)
unzip v0-court-management.zip
cd v0-court-management
npm install
npm run dev

→ Open http://localhost:3000
→ UI hoàn chỉnh đang chạy! ✅

# BƯỚC 4: Integrate vào project (10 phút)
cp -r components/* ../CMS/src/components/
cp -r pages/* ../CMS/src/pages/

→ Done! 1 screen hoàn thành trong 20 phút!
```

**Repeat cho 177 screens:**
- Automated: 177 screens × 20 phút = ~59 giờ = **7.5 ngày**
- Thủ công: 177 screens × 4 giờ = 708 giờ = **89 ngày**
- **Tiết kiệm: 91% thời gian!**

---

### 🤖 GitHub Copilot Workspace

**Auto-generate entire features:**

```bash
# 1. Install Copilot Workspace
# https://github.com/features/copilot

# 2. Create feature request
File: .github/copilot-workspace/court-management.md

Paste:
"""
Feature: Court Management Module

Requirements from: docs/UI_MOCKUPS_MODULE1_COURT_MANAGEMENT.md

Generate:
1. All 10 screens as React components
2. API integration
3. State management (Redux)
4. Vietnamese i18n
5. Responsive design
6. Unit tests

Tech: React + TypeScript + Tailwind
"""

# 3. Copilot Workspace generates:
→ 10 component files
→ API hooks
→ Redux slices
→ i18n translations
→ Tests
→ All in ~10 phút!

# 4. Review & merge
git add .
git commit -m "feat: Court Management module (AI generated)"
```

**Cost:** $10-20/tháng (GitHub Copilot)

---

## 6. WORKFLOW TỰ ĐỘNG

### 🔄 End-to-End Automation

**Từ Mockup → Production trong 1 ngày:**

```
┌─────────────────────────────────────────────────────────────────────┐
│ INPUT: UI_MOCKUPS_MODULE*.md (177 screens)                          │
└────────────────┬────────────────────────────────────────────────────┘
                 │
                 ↓
┌─────────────────────────────────────────────────────────────────────┐
│ STEP 1: AI Design Generation (v0.dev)                               │
│ • Paste mockup description                                          │
│ • Generate preview                                                  │
│ • Refine với prompts                                                │
│ • Export code                                                       │
│ Time: ~20 phút/screen × 177 = 59 giờ                                │
└────────────────┬────────────────────────────────────────────────────┘
                 │
                 ↓
┌─────────────────────────────────────────────────────────────────────┐
│ STEP 2: Code Integration (Copilot)                                  │
│ • Copy generated components                                         │
│ • Auto-integrate với existing codebase                              │
│ • Fix imports, types                                                │
│ • Add API calls                                                     │
│ Time: ~10 phút/screen × 177 = 30 giờ                                │
└────────────────┬────────────────────────────────────────────────────┘
                 │
                 ↓
┌─────────────────────────────────────────────────────────────────────┐
│ STEP 3: Polish & QA (Human)                                         │
│ • Review UI quality                                                 │
│ • Fix Vietnamese text                                               │
│ • Test responsive                                                   │
│ • Add finishing touches                                             │
│ Time: ~30 phút/screen × 177 = 89 giờ                                │
└────────────────┬────────────────────────────────────────────────────┘
                 │
                 ↓
┌─────────────────────────────────────────────────────────────────────┐
│ OUTPUT: Production-ready application                                │
│ ✅ 177 screens implemented                                          │
│ ✅ Responsive (Desktop, Tablet, Mobile)                             │
│ ✅ Vietnamese throughout                                            │
│ ✅ Material Design 3 compliant                                      │
│ Total time: 178 giờ = ~22 ngày (với 1 người)                       │
│ Or: ~11 ngày (với 2 người)                                          │
│ Or: ~5 ngày (với 4 người + AI)                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 7. SETUP GUIDE - AUTOMATED WORKFLOW

### 🚀 Quick Start (1 giờ setup)

**A. Install Tools:**

```bash
# 1. VS Code hoặc Cursor AI
# Cursor (recommended): https://cursor.sh
# Download → Install

# 2. GitHub Copilot
# https://github.com/features/copilot
# Subscribe: $10/tháng (or free cho students)

# 3. Claude Desktop (optional)
# https://claude.ai/download
# FREE account

# 4. v0.dev account
# https://v0.dev
# Sign up with GitHub - FREE tier
```

**B. Setup Project:**

```bash
# 1. Create Next.js project
npx create-next-app@latest cms-ui --typescript --tailwind --app

cd cms-ui

# 2. Install UI library
npx shadcn-ui@latest init

# 3. Add Vietnamese font
# tailwind.config.ts
fontFamily: {
  sans: ['Inter', 'Noto Sans Vietnamese', 'sans-serif'],
}

# 4. Install i18n
npm install next-intl

# 5. Ready! 🎉
```

**C. Generate First Screen:**

```bash
# 1. Open v0.dev in browser

# 2. Paste prompt cho Court List screen (xem section 2)

# 3. Generate → Review → Export

# 4. Copy code vào project:
src/app/admin/courts/page.tsx

# 5. Run:
npm run dev

# 6. Open: http://localhost:3000/admin/courts

# 7. Screen hoàn chỉnh! ✅
```

---

## 8. COST ANALYSIS

### 💰 So sánh Chi phí

**Option 1: Thủ công (Traditional)**
```
Designer: $30/giờ × 708 giờ = $21,240
Developer: $50/giờ × 708 giờ = $35,400
─────────────────────────────
Total: $56,640
Time: 6 tháng
```

**Option 2: AI-Assisted (KHUYẾN NGHỊ)**
```
v0.dev Pro: $20/tháng × 3 tháng = $60
GitHub Copilot: $20/tháng × 3 tháng = $60
Designer (polish): $30/giờ × 89 giờ = $2,670
Developer (integrate): $50/giờ × 89 giờ = $4,450
─────────────────────────────
Total: $7,240
Time: 3 tháng
Tiết kiệm: $49,400 (87%) ✅
```

**Option 3: Full AI (Aggressive)**
```
v0.dev Pro: $20/tháng × 2 tháng = $40
Claude Pro: $20/tháng × 2 tháng = $40
Developer (review only): $50/giờ × 40 giờ = $2,000
─────────────────────────────
Total: $2,080
Time: 2 tháng
Tiết kiệm: $54,560 (96%) ✅✅
Risk: Cần QA kỹ hơn
```

---

## 9. RECOMMENDED WORKFLOW

### 🎯 Cách TỐI ƯU cho dự án này

**Week 1: Setup + Pilot**
```
Day 1-2: Setup tools (v0.dev, Copilot, Cursor)
Day 3-4: Generate Module 1 (10 screens) để test
Day 5: Review, refine, polish
→ Proof of concept: 1 module hoàn chỉnh
```

**Week 2-4: Admin Dashboard (Modules 1-10)**
```
Mỗi ngày:
- Sáng: Generate 5-6 screens với v0.dev
- Chiều: Integrate code, test, fix bugs
- Tối: Review, commit code

3 tuần × 5 ngày × 6 screens = 90 screens
+ 87 screens còn lại = 177 screens
```

**Week 5: Public Website**
```
- Homepage, Search, Booking flow
- Mobile responsive
- QR code integration
```

**Week 6: Mobile App**
```
- Flutter + AI (Copilot for Dart)
- Hoặc React Native (v0.dev)
```

**Week 7: Polish & QA**
```
- Manual review tất cả screens
- Fix bugs, Vietnamese text
- Accessibility check
- Performance optimization
```

**Week 8: Deploy**
```
- Staging deployment
- User testing
- Fixes
- Production deployment
```

**Total: 8 tuần (2 tháng) thay vì 6 tháng!**

---

## 10. STEP-BY-STEP: AUTO-GENERATE MODULE 1

### 📝 Script Tự động

**File: `scripts/generate-ui.js`**

```javascript
// Auto-generate tất cả screens Module 1

const screens = [
  {
    name: 'CourtList',
    mockup: 'UI_MOCKUPS_MODULE1_COURT_MANAGEMENT.md',
    section: '## 1. COURT LIST SCREEN'
  },
  {
    name: 'AddCourt',
    mockup: 'UI_MOCKUPS_MODULE1_COURT_MANAGEMENT.md',
    section: '## 2. ADD/EDIT COURT FORM'
  },
  // ... 8 screens nữa
];

async function generateScreen(screen) {
  const mockupContent = readMockup(screen.mockup, screen.section);
  const prompt = createPrompt(mockupContent, screen.name);

  // Call v0.dev API (or Claude API)
  const code = await v0API.generate(prompt);

  // Save to file
  fs.writeFileSync(`src/components/${screen.name}.tsx`, code);

  console.log(`✅ Generated ${screen.name}`);
}

// Generate tất cả
for (const screen of screens) {
  await generateScreen(screen);
  await sleep(5000); // Rate limit
}

console.log('🎉 All screens generated!');
```

**Chạy script:**
```bash
node scripts/generate-ui.js

→ Output:
✅ Generated CourtList
✅ Generated AddCourt
✅ Generated CourtDetail
... (10 screens)
🎉 All Module 1 screens generated in 5 phút!
```

---

## 🎁 BONUS: Ready-to-use Prompts

### Template Prompts cho v0.dev

**Prompt cho Admin Dashboard Screen:**
```
Create an admin dashboard screen with Material Design 3:

Layout:
• Top navbar: Logo "SPORTCOURT" left, Bell icon + User avatar right
• Page header: Title "[Vietnamese title]" + Primary action button
• [Describe content: cards, tables, charts, etc.]

Style:
• Primary: #1E40AF (blue)
• Success: #10B981 (green)
• Error: #EF4444 (red)
• Font: Inter
• 8px grid spacing
• Shadow: subtle elevation
• Border radius: 8-12px

Data:
• Vietnamese labels throughout
• Sample data: [Provide Vietnamese data]
• VND currency: "1.000.000đ"

Tech:
• React + TypeScript
• Tailwind CSS
• Responsive: Desktop 1920px
```

**Prompt cho Public Website:**
```
Create a booking website page:

Layout:
• Clean, modern, user-friendly
• [Describe layout]

Features:
• Vietnamese language
• Mobile-first responsive
• Fast loading
• Clear CTAs

Style:
• Modern, trustworthy design
• Primary color: Blue #1E40AF
• Lots of whitespace
• Card-based layout

Tech:
• Next.js + Tailwind
• SSR for SEO
```

---

## 📞 SUPPORT & NEXT STEPS

### Bắt đầu ngay:

**Nhanh nhất (1 ngày):**
```
1. Tạo tài khoản v0.dev (FREE)
2. Paste prompt cho 1 screen
3. Generate → Test → Deploy
4. Repeat 177 lần với script
```

**Chất lượng cao (1 tuần):**
```
1. Setup v0.dev + Copilot + Cursor
2. Generate all screens
3. Polish manually (20% effort)
4. QA & deploy
```

**Production-ready (2-3 tuần):**
```
1. AI generate (Week 1)
2. Human polish (Week 2)
3. QA + Deploy (Week 3)
```

---

## ✅ TÓM TẮT

**Bạn KHÔNG cần vẽ tay trong Figma!**

**Chọn 1 trong 3:**

**🥇 Nhanh nhất:** v0.dev
- Input: Text prompts từ mockups
- Output: React code
- Time: 7-10 ngày (automated)
- Cost: $20-50/tháng
- **KHUYẾN NGHỊ CHO BẠN** ⭐

**🥈 Balanced:** Galileo AI (Figma) + Copilot
- Input: Prompts
- Output: Figma designs + Code
- Time: 2-3 tuần
- Cost: $40/tháng

**🥉 Manual:** Traditional Figma
- Input: Mockups
- Output: Figma designs → Code
- Time: 10 tuần
- Cost: $0 tools (nhưng nhiều labor)

---

**KHUYẾN NGHỊ:**

🚀 **Dùng v0.dev + GitHub Copilot:**
- Generate 80% tự động
- Polish 20% thủ công
- Timeline: 2-3 tuần
- Cost: ~$100 total
- Quality: Production-ready

**Bắt đầu ngay:** https://v0.dev

🎉 **Chúc bạn thành công!**
