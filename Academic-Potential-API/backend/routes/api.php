<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;


Route::options('/{any}', function () {
    return response('', 200)
        ->header('Access-Control-Allow-Origin', '*')
        ->header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        ->header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
})->where('any', '.*');

// Health check
Route::get('/', function () {
    return response()->json([
        "message" => "Academic Potential API (Laravel) is running!",
        "version" => "2.0",
        "timestamp" => now()->toISOString()
    ])->header('Access-Control-Allow-Origin', '*');
});

// ── AUTH: Login ──────────────────────────────────────────────────────────────
Route::post('/login', function (Request $request) {
    $data = $request->json()->all();
    $regNo = $data['reg_no'] ?? '';
    $password = $data['password'] ?? '';
    $name = $data['name'] ?? 'Sunil Kumar';

    if (empty($regNo) || empty($password)) {
        return response()->json([
            'success' => false,
            'message' => 'Registration number and password are required.'
        ], 422)->header('Access-Control-Allow-Origin', '*');
    }

    // Try scraping actual LPU UMS data via Python script
    $scrapedData = null;
    try {
        $cmd = "C:\\Python313\\python.exe " . base_path('fetch_ums.py') . " " . escapeshellarg($regNo) . " " . escapeshellarg($password);
        $output = shell_exec($cmd);
        $result = json_decode($output, true);
        if ($result && isset($result['success']) && $result['success']) {
            if (isset($result['profile']['data'])) {
                $scrapedData = $result;
            }
        }
    } catch (\Exception $e) {
        // Fallback to mock data if scraper fails (e.g., due to Turnstile captcha)
    }

    // Default mock data structure
    $studentData = [
        'reg_no'     => strtoupper($regNo),
        'name'       => $name,
        'dept'       => 'Computer Science & Engineering',
        'year'       => '3rd Year',
        'semester'   => '6th Semester',
        'batch'      => '2022-2026',
        'section'    => 'A',
        'cgpa'       => 8.7,
        'attendance' => 88,
        'credits_earned' => 112,
        'credits_total'  => 140,
        'employability_score' => 82,
        'avatar_initials' => strtoupper(substr($name, 0, 1)),
    ];

    // If scraping was successful, map the real UMS data
    if ($scrapedData && isset($scrapedData['profile']['data'])) {
        $p = $scrapedData['profile']['data'];
        
        if (isset($p['Name']['Full Name'])) $studentData['name'] = $p['Name']['Full Name'];
        elseif (isset($p['Name'])) $studentData['name'] = is_array($p['Name']) ? implode(" ", $p['Name']) : $p['Name'];
        
        if (isset($p['Programme'])) $studentData['dept'] = $p['Programme'];
        if (isset($p['Section'])) $studentData['section'] = $p['Section'];
        
        if (isset($scrapedData['grades']['data']) && is_array($scrapedData['grades']['data']) && count($scrapedData['grades']['data']) > 0) {
            $lastTerm = end($scrapedData['grades']['data']);
            if (isset($lastTerm['tgpa'])) {
                $studentData['cgpa'] = floatval($lastTerm['tgpa']);
            }
        }
        
        $studentData['avatar_initials'] = strtoupper(substr($studentData['name'], 0, 1));
    }

    return response()->json([
        'success' => true,
        'token' => 'nexus_ums_token_' . md5($regNo),
        'student' => $studentData,
        'scraped' => $scrapedData !== null
    ])->header('Access-Control-Allow-Origin', '*');
});

// ── STUDENT PROFILE ──────────────────────────────────────────────────────────
Route::get('/student/profile', function () {
    return response()->json([
        'success' => true,
        'data' => [
            'reg_no'     => 'RA2211003010042',
            'name'       => 'Sunil Kumar',
            'dept'       => 'Computer Science & Engineering',
            'year'       => '3rd Year',
            'semester'   => '6th Semester',
            'batch'      => '2022-2026',
            'section'    => 'A',
            'cgpa'       => 8.7,
            'attendance' => 88,
            'credits_earned' => 112,
            'credits_total'  => 140,
            'employability_score' => 82,
        ]
    ])->header('Access-Control-Allow-Origin', '*');
});

// ── CGPA HISTORY ─────────────────────────────────────────────────────────────
Route::get('/student/cgpa-history', function () {
    return response()->json([
        'success' => true,
        'data' => [
            ['semester' => 'Sem 1', 'cgpa' => 7.2],
            ['semester' => 'Sem 2', 'cgpa' => 7.8],
            ['semester' => 'Sem 3', 'cgpa' => 8.1],
            ['semester' => 'Sem 4', 'cgpa' => 8.4],
            ['semester' => 'Sem 5', 'cgpa' => 8.6],
            ['semester' => 'Sem 6', 'cgpa' => 8.7],
        ]
    ])->header('Access-Control-Allow-Origin', '*');
});

// ── SUBJECTS ─────────────────────────────────────────────────────────────────
Route::get('/student/subjects', function () {
    return response()->json([
        'success' => true,
        'data' => [
            ['code' => 'CS3001', 'name' => 'Machine Learning',      'credits' => 4, 'grade' => 'O',  'marks' => 95, 'status' => 'Completed'],
            ['code' => 'CS3002', 'name' => 'Computer Networks',     'credits' => 4, 'grade' => 'A+', 'marks' => 89, 'status' => 'Completed'],
            ['code' => 'CS3003', 'name' => 'Operating Systems',     'credits' => 3, 'grade' => 'A',  'marks' => 84, 'status' => 'Completed'],
            ['code' => 'CS3004', 'name' => 'Database Systems',      'credits' => 3, 'grade' => 'A+', 'marks' => 91, 'status' => 'Completed'],
            ['code' => 'CS3005', 'name' => 'Software Engineering',  'credits' => 3, 'grade' => 'O',  'marks' => 93, 'status' => 'Completed'],
            ['code' => 'CS3006', 'name' => 'Cloud Computing',       'credits' => 3, 'grade' => '-',  'marks' => 72, 'status' => 'In Progress'],
        ]
    ])->header('Access-Control-Allow-Origin', '*');
});

// ── SKILLS ───────────────────────────────────────────────────────────────────
Route::get('/student/skills', function () {
    return response()->json([
        'success' => true,
        'data' => [
            ['name' => 'Python',          'level' => 88, 'category' => 'Language'],
            ['name' => 'React / Next.js', 'level' => 75, 'category' => 'Framework'],
            ['name' => 'Machine Learning','level' => 70, 'category' => 'AI/ML'],
            ['name' => 'SQL / NoSQL',     'level' => 80, 'category' => 'Database'],
            ['name' => 'Java',            'level' => 65, 'category' => 'Language'],
            ['name' => 'Docker / Cloud',  'level' => 58, 'category' => 'DevOps'],
        ]
    ])->header('Access-Control-Allow-Origin', '*');
});

// ── ATTENDANCE BREAKDOWN ──────────────────────────────────────────────────────
Route::get('/student/attendance', function () {
    return response()->json([
        'success' => true,
        'overall' => 88,
        'data' => [
            ['subject' => 'Machine Learning',     'present' => 42, 'total' => 46, 'pct' => 91],
            ['subject' => 'Computer Networks',    'present' => 38, 'total' => 44, 'pct' => 86],
            ['subject' => 'Operating Systems',    'present' => 35, 'total' => 40, 'pct' => 87],
            ['subject' => 'Database Systems',     'present' => 36, 'total' => 40, 'pct' => 90],
            ['subject' => 'Software Engineering', 'present' => 33, 'total' => 38, 'pct' => 87],
            ['subject' => 'Cloud Computing',      'present' => 28, 'total' => 36, 'pct' => 78],
        ]
    ])->header('Access-Control-Allow-Origin', '*');
});

// ── CAREER RECOMMENDATIONS ───────────────────────────────────────────────────
Route::get('/student/career', function () {
    return response()->json([
        'success' => true,
        'score' => 82,
        'companies' => [
            ['name' => 'Google',    'role' => 'SWE Intern',      'match' => 91, 'emoji' => '🏢'],
            ['name' => 'Microsoft', 'role' => 'Cloud Engineer',  'match' => 87, 'emoji' => '💼'],
            ['name' => 'Amazon',    'role' => 'SDE-I',           'match' => 83, 'emoji' => '📦'],
            ['name' => 'OpenAI',    'role' => 'ML Engineer',     'match' => 78, 'emoji' => '🤖'],
        ]
    ])->header('Access-Control-Allow-Origin', '*');
});

// ── NOTIFICATIONS ────────────────────────────────────────────────────────────
Route::get('/student/notifications', function () {
    return response()->json([
        'success' => true,
        'data' => [
            ['id' => 1, 'type' => 'exam',    'title' => 'End Semester Exam',      'body' => 'CS3006 exam scheduled on May 22nd, 2026.', 'time' => '2h ago',  'read' => false],
            ['id' => 2, 'type' => 'grade',   'title' => 'Grade Released',          'body' => 'CS3001 ML grade updated to O (95 marks).',  'time' => '1d ago',  'read' => false],
            ['id' => 3, 'type' => 'alert',   'title' => 'Attendance Warning',      'body' => 'Cloud Computing attendance below 80%.', 'time' => '2d ago',  'read' => false],
            ['id' => 4, 'type' => 'event',   'title' => 'Hackathon Registration',  'body' => 'SRM HackFest 2026 open for registrations.', 'time' => '3d ago',  'read' => true],
            ['id' => 5, 'type' => 'general', 'title' => 'Fee Payment Reminder',   'body' => 'Semester fee due by May 30th.', 'time' => '4d ago',  'read' => true],
        ]
    ])->header('Access-Control-Allow-Origin', '*');
});

// ── PREDICT (original) ───────────────────────────────────────────────────────
Route::post('/predict', function (Request $request) {
    try {
        $data = $request->json()->all();
        $cgpa            = floatval($data['cgpa'] ?? 0);
        $attendance      = floatval($data['attendance'] ?? 0);
        $internships     = floatval($data['internships'] ?? 0);
        $extracurriculars = floatval($data['extracurriculars'] ?? 0);
        $technicalSkills = floatval($data['technicalSkills'] ?? 0);

        $score = ($cgpa * 4) + ($attendance * 0.2) + ($internships * 5) + ($extracurriculars * 2) + ($technicalSkills * 0.15);
        $score += mt_rand(-3, 3);
        $score = min(100, max(0, $score));

        $companies = [];
        if ($score >= 90) {
            $companies = [
                ["name" => "Google",    "role" => "Software Engineer", "logo" => "🌐"],
                ["name" => "Meta",      "role" => "Frontend Engineer", "logo" => "♾️"],
                ["name" => "Apple",     "role" => "Systems Engineer",  "logo" => "🍎"],
            ];
        } elseif ($score >= 80) {
            $companies = [
                ["name" => "Microsoft", "role" => "SDE 1",             "logo" => "🪟"],
                ["name" => "Amazon",    "role" => "SDE",               "logo" => "📦"],
                ["name" => "Atlassian", "role" => "Backend Engineer",  "logo" => "🔷"],
            ];
        } elseif ($score >= 70) {
            $companies = [
                ["name" => "Cisco",     "role" => "Network Engineer",  "logo" => "📡"],
                ["name" => "IBM",       "role" => "Cloud Engineer",    "logo" => "☁️"],
                ["name" => "Oracle",    "role" => "Database Engineer", "logo" => "💿"],
            ];
        } elseif ($score >= 60) {
            $companies = [
                ["name" => "Accenture", "role" => "Associate SWE",     "logo" => "🏢"],
                ["name" => "TCS",       "role" => "Systems Engineer",  "logo" => "💻"],
                ["name" => "Infosys",   "role" => "Systems Engineer",  "logo" => "⚙️"],
            ];
        } elseif ($score >= 50) {
            $companies = [
                ["name" => "Tech Startups", "role" => "Junior Developer", "logo" => "🚀"],
                ["name" => "Cognizant",     "role" => "Programmer Analyst", "logo" => "🏢"],
                ["name" => "Wipro",         "role" => "Project Engineer",   "logo" => "🌐"],
            ];
        } else {
            $companies = [
                ["name" => "Local Agencies", "role" => "Web Developer",   "logo" => "📱"],
                ["name" => "Internships",    "role" => "Trainee",         "logo" => "🎓"],
                ["name" => "Freelance",      "role" => "Contractor",      "logo" => "💼"],
            ];
        }

        return response()->json([
            'success' => true,
            'employment_potential_score' => round($score, 2),
            'recommended_companies' => $companies,
        ])->header('Access-Control-Allow-Origin', '*');

    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'error'   => $e->getMessage(),
        ], 400)->header('Access-Control-Allow-Origin', '*');
    }
});

// ── CV UPLOAD & ANALYSIS ──────────────────────────────────────────────────────
Route::post('/upload-cv', function (Request $request) {
    try {
        if (!$request->hasFile('cv')) {
            return response()->json(['success' => false, 'error' => 'No file uploaded'], 400);
        }

        $file = $request->file('cv');
        $mimeType = $file->getMimeType();
        $base64Data = base64_encode(file_get_contents($file->getRealPath()));

        $geminiKey = env('GEMINI_API_KEY');
        if (!$geminiKey) {
            return response()->json([
                'success' => false,
                'error' => 'GEMINI_API_KEY is not set. Cannot perform AI analysis.'
            ], 400)->header('Access-Control-Allow-Origin', '*');
        }

        // Use gemini-3.1-flash-lite to match the other endpoint
        $geminiEndpoint = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=" . $geminiKey;

        $prompt = "Analyze this document. If it is NOT a resume or CV (e.g. it is just random text, an image, or a non-career document), respond EXACTLY with this JSON and nothing else: {\"is_resume\": false}. If it IS a resume or CV, evaluate it and return EXACTLY this JSON and nothing else: {\"is_resume\": true, \"ats_score\": <number 0-100>, \"eligibility\": [{\"name\": \"<company>\", \"role\": \"<role>\", \"logo\": \"<emoji>\"}], \"achievements\": [{\"title\": \"<achievement title>\", \"date\": \"<month year>\", \"desc\": \"<short description>\", \"icon\": \"<emoji>\"}], \"skills\": [{\"name\": \"<skill name>\", \"level\": <number 0-100>}], \"feedback\": \"<detailed personalized feedback based strictly on the contents of the resume>\"}. Do not use markdown code blocks like ```json, just return the raw JSON string.";

        $payload = [
            'contents' => [
                [
                    'parts' => [
                        [
                            'inlineData' => [
                                'mimeType' => $mimeType,
                                'data' => $base64Data
                            ]
                        ],
                        [
                            'text' => $prompt
                        ]
                    ]
                ]
            ]
        ];

        $apiResponse = \Illuminate\Support\Facades\Http::withOptions(['verify' => false])->withHeaders([
            'Content-Type' => 'application/json',
        ])->post($geminiEndpoint, $payload);

        if ($apiResponse->successful()) {
            $dataApi = $apiResponse->json();
            $responseText = $dataApi['candidates'][0]['content']['parts'][0]['text'] ?? '';
            
            // Clean markdown if AI still added it
            $responseText = str_replace(['```json', '```'], '', $responseText);
            $result = json_decode(trim($responseText), true);

            if (!$result || !isset($result['is_resume'])) {
                return response()->json([
                    'success' => false,
                    'error' => 'Failed to parse AI response.'
                ], 400)->header('Access-Control-Allow-Origin', '*');
            }

            if ($result['is_resume'] === false) {
                return response()->json([
                    'success' => false,
                    'is_resume' => false,
                    'error' => 'The uploaded document does not appear to be a CV. Please upload your actual resume.'
                ], 200)->header('Access-Control-Allow-Origin', '*');
            }

            return response()->json([
                'success' => true,
                'is_resume' => true,
                'ats_score' => $result['ats_score'] ?? mt_rand(75, 95),
                'eligibility' => $result['eligibility'] ?? [],
                'achievements' => $result['achievements'] ?? [],
                'skills' => $result['skills'] ?? [],
                'feedback' => $result['feedback'] ?? 'Your CV has been analyzed.'
            ])->header('Access-Control-Allow-Origin', '*');
        } else {
            return response()->json([
                'success' => false,
                'error' => 'API Error: ' . $apiResponse->body()
            ], 400)->header('Access-Control-Allow-Origin', '*');
        }

    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'error'   => $e->getMessage()
        ], 400)->header('Access-Control-Allow-Origin', '*');
    }
});

// ── AI ASSISTANT CHAT ────────────────────────────────────────────────────────
Route::post('/chat', function (Request $request) {
    try {
        $data = $request->json()->all();
        $message = strtolower($data['message'] ?? '');
        $context = $data['context'] ?? [];

        $cgpa = $context['cgpa'] ?? 'N/A';
        $attendance = $context['attendance'] ?? 'N/A';
        $skills = implode(', ', array_map(function($s) { return $s['name']; }, $context['skills'] ?? []));
        $name = $context['name'] ?? 'Student';

        // Real Gemini AI Integration
        $geminiKey = env('GEMINI_API_KEY');
        if (!$geminiKey) {
            $response = "I am ready to become a real AI! However, my creator has not given me a Gemini API key yet. Please add your `GEMINI_API_KEY` to the `.env` file in the backend folder to activate my full intelligence.";
        } else {
            $systemPrompt = "You are Nexus AI, a helpful, intelligent, and highly capable academic assistant. You have access to the user's university data:\nName: {$name}\nCGPA: {$cgpa}\nAttendance: {$attendance}%\nSkills: {$skills}.\n\nIMPORTANT: Only answer the user's specific question. Do NOT bring up or summarize the user's CGPA, attendance, or skills unless the user explicitly asks about them or they are directly relevant to the specific question asked. If the user says 'hi' or 'how are you', just reply with a simple greeting. Keep responses concise, direct, and formatted in markdown.";

            $geminiEndpoint = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=" . $geminiKey;
            
            $payload = [
                'contents' => [
                    [
                        'parts' => [
                            ['text' => $systemPrompt . "\n\nUser Question: " . $message]
                        ]
                    ]
                ]
            ];

            $apiResponse = \Illuminate\Support\Facades\Http::withOptions(['verify' => false])->withHeaders([
                'Content-Type' => 'application/json',
            ])->post($geminiEndpoint, $payload);

            if ($apiResponse->successful()) {
                $dataApi = $apiResponse->json();
                $response = $dataApi['candidates'][0]['content']['parts'][0]['text'] ?? "Sorry, I couldn't generate a response.";
            } else {
                $response = "API Error: " . $apiResponse->body();
            }
        }

        return response()->json([
            'success' => true,
            'reply' => $response
        ])->header('Access-Control-Allow-Origin', '*');

    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'error'   => $e->getMessage()
        ], 400)->header('Access-Control-Allow-Origin', '*');
    }
});
