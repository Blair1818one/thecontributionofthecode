// --- DOM Elements ---
const loginView = document.getElementById('login-view');
const dashboardView = document.getElementById('dashboard-view');
const loginForm = document.getElementById('loginForm');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const roleInput = document.getElementById('role');
const messageBox = document.getElementById('message');
const btnLoader = document.getElementById('btnLoader');
const btnText = document.getElementById('btnText');
const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');

// Dashboard Elements
const welcomeName = document.getElementById('welcome-name');
const userDisplayName = document.getElementById('user-display-name');
const userDisplayRole = document.getElementById('user-display-role');
const roleContentBody = document.getElementById('role-content-body');
const adminLinks = document.getElementById('admin-links');

// --- Mock Database with YOUR actual users ---
const mockDatabase = {
    users: [
        {
            id: 1,
            name: "Alice Johnson",
            email: "alice@ucu.ac.ug",
            password_hash: "hashedpwd1", // Hashed password
            role: "student",
            department: "Engineering"
        },
        {
            id: 2,
            name: "Bob Smith",
            email: "bob@ucu.ac.ug",
            password_hash: "hashedpwd2", // Hashed password
            role: "student",
            department: "Science"
        },
        {
            id: 3,
            name: "Carol Adams",
            email: "carol@ucu.ac.ug",
            password_hash: "hashedpwd3", // Hashed password
            role: "student",
            department: "Business"
        },
        {
            id: 4,
            name: "David Brown",
            email: "david@ucu.ac.ug",
            password_hash: "hashedpwd4", // Hashed password
            role: "supervisor",
            department: "Engineering"
        },
        {
            id: 5,
            name: "Eve Williams",
            email: "eve@ucu.ac.ug",
            password_hash: "hashedpwd5", // Hashed password
            role: "admin",
            department: "Administration"
        },
        {
            id: 6,
            name: "Pop Sky",
            email: "pop@ucu.ac.ug",
            password_hash: "$2b$10$KjMioGFvOE692mvPl1xE8u3lpktSQEFlFVftedwNbosdqwYnHpcbq", // bcrypt hash
            role: "student",
            department: ""
        },
        {
            id: 7,
            name: "Mukisa Dan",
            email: "Mukisa23@ucu.ac.ug",
            password_hash: "$2b$10$DLdXQi38jAePnp6ljlvDb.A/0o9Eh77K4I04OqzdkvLsjpujf6xIS", // bcrypt hash
            role: "student",
            department: ""
        }
    ]
};

// --- IMPORTANT: To test, we need to know what plain passwords were used ---
// Since we can't decrypt bcrypt hashes, let's create a testing version
// In production, you'll compare using bcrypt.compare()

// For testing purposes only - In reality, you should use bcrypt.compare()
const testPlainPasswords = {
    "alice@ucu.ac.ug": "password1", // Replace with actual password
    "bob@ucu.ac.ug": "password2",
    "carol@ucu.ac.ug": "password3",
    "david@ucu.ac.ug": "password4",
    "eve@ucu.ac.ug": "password5",
    "pop@ucu.ac.ug": "test123", // Common test password for bcrypt hash
    "Mukisa23@ucu.ac.ug": "mukisa123" // Common test password for bcrypt hash
};

// --- Mock Backend Function with Database Check ---
function mockLoginApi(email, password, role) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            // Find user by email (case-insensitive)
            const user = mockDatabase.users.find(u => 
                u.email.toLowerCase() === email.toLowerCase()
            );
            
            if (!user) {
                reject({ 
                    message: "No account found with this email address." 
                });
                return;
            }
            
            // Check if selected role matches user's role
            // Note: Your database has 'admin', 'supervisor', 'student'
            // But your form has 'ceo', 'manager', 'sales'
            // We need to map them
            const roleMapping = {
                'ceo': 'admin',
                'manager': 'supervisor',
                'sales': 'student'
            };
            
            const mappedRole = roleMapping[role];
            
            if (user.role !== mappedRole) {
                reject({ 
                    message: `This account is registered as a ${user.role}, not a ${mappedRole}. Please select the correct role.` 
                });
                return;
            }
            
            // For demo/testing: Check against test plain passwords
            // In REAL implementation, you would use bcrypt.compare(password, user.password_hash)
            if (testPlainPasswords[email.toLowerCase()] !== password) {
                reject({ 
                    message: "Incorrect password. Please try again." 
                });
                return;
            }
            
            // Success - valid credentials
            resolve({
                status: 'success',
                token: 'mock-jwt-token-' + user.id,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: role, // Use the form role (ceo/manager/sales)
                    department: user.department
                }
            });
        }, 1000); // Simulate network delay
    });
}

// --- Event Listeners ---

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Reset UI
    messageBox.classList.add('hidden');
    messageBox.className = "mt-4 text-center text-sm font-medium hidden p-2 rounded"; // reset colors
    
    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();
    const role = roleInput.value;

    // Basic Client Validation
    if (!username || !password) {
        showMessage('Please enter both username and password.', 'error');
        return;
    }

    // Loading State
    setLoading(true);

    try {
        // CALLING MOCK API with database check
        const data = await mockLoginApi(username, password, role);

        if (data.status === 'success') {
            // Success Logic
            showMessage('Login successful! Redirecting...', 'success');
            
            // Simulate saving to local storage
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));

            setTimeout(() => {
                loadDashboard(data.user);
            }, 800);
        }
    } catch (err) {
        // Error Logic - wrong password or user not found
        showMessage(err.message || 'Login failed. Invalid credentials.', 'error');
    } finally {
        setLoading(false);
    }
});

logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    // Animate transition back
    dashboardView.classList.add('hidden');
    loginView.classList.remove('hidden');
    
    // Reset form
    usernameInput.value = '';
    passwordInput.value = '';
    messageBox.classList.add('hidden');
});

// --- Helper Functions ---

function showMessage(msg, type) {
    messageBox.textContent = msg;
    messageBox.classList.remove('hidden');
    if (type === 'error') {
        messageBox.classList.add('bg-red-100', 'text-red-700');
        messageBox.classList.remove('bg-green-100', 'text-green-700');
    } else {
        messageBox.classList.add('bg-green-100', 'text-green-700');
        messageBox.classList.remove('bg-red-100', 'text-red-700');
    }
}

function setLoading(isLoading) {
    if (isLoading) {
        btnLoader.classList.remove('hidden');
        btnText.textContent = 'Verifying...';
        loginBtn.disabled = true;
        loginBtn.classList.add('opacity-75', 'cursor-not-allowed');
    } else {
        btnLoader.classList.add('hidden');
        btnText.textContent = 'Sign In';
        loginBtn.disabled = false;
        loginBtn.classList.remove('opacity-75', 'cursor-not-allowed');
    }
}

function loadDashboard(user) {
    // Switch Views
    loginView.classList.add('hidden');
    dashboardView.classList.remove('hidden');
    dashboardView.classList.add('flex'); // Ensure flex is applied

    // Populate Data
    welcomeName.textContent = user.name;
    userDisplayName.textContent = user.name;
    
    // Map role for display
    const roleDisplayMap = {
        'ceo': 'Admin',
        'manager': 'Supervisor',
        'sales': 'Student'
    };
    userDisplayRole.textContent = roleDisplayMap[user.role] || user.role;

    // Customize based on Role
    updateRoleContent(user.role);
}

function updateRoleContent(role) {
    let content = "";
    
    if (role === 'ceo') {
        content = `
            <div class="space-y-4">
                <div class="p-4 bg-yellow-50 border border-yellow-200 rounded">
                    <h4 class="font-bold text-yellow-800">Administrator Dashboard</h4>
                    <p>You have full system access and can manage all users and settings.</p>
                </div>
                <button class="bg-gray-800 text-white px-4 py-2 rounded shadow hover:bg-gray-900">Manage Users</button>
            </div>
        `;
        adminLinks.classList.remove('hidden');
    } else if (role === 'manager') {
        content = `
            <div class="space-y-4">
                <div class="p-4 bg-blue-50 border border-blue-200 rounded">
                    <h4 class="font-bold text-blue-800">Supervisor Dashboard</h4>
                    <p>You can manage student projects, review submissions, and assign grades.</p>
                </div>
                <button class="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700">Review Student Projects</button>
            </div>
        `;
        adminLinks.classList.remove('hidden');
    } else {
        // Student/Sales
        content = `
            <div class="space-y-4">
                <div class="p-4 bg-green-50 border border-green-200 rounded">
                    <h4 class="font-bold text-green-800">Student Dashboard</h4>
                    <p>Welcome to the UCU Innovation Hub! Submit projects, join events, and collaborate with peers.</p>
                </div>
                <button class="bg-green-600 text-white px-4 py-2 rounded shadow hover:bg-green-700">Submit New Project</button>
            </div>
        `;
        adminLinks.classList.add('hidden');
    }

    roleContentBody.innerHTML = content;
}

// Check if already logged in (persistence check)
window.addEventListener('load', () => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
        // If you want auto-login, uncomment below:
        // loadDashboard(JSON.parse(storedUser));
    }
    
    // Add test credentials helper to console
    console.log("=== UCU Innovation Hub Test Credentials ===");
    console.log("NOTE: These are example passwords. Use actual passwords from your database.");
    console.log("1. Admin (CEO role): eve@ucu.ac.ug / password5");
    console.log("2. Supervisor (Manager role): david@ucu.ac.ug / password4");
    console.log("3. Student (Sales role):");
    console.log("   - alice@ucu.ac.ug / password1");
    console.log("   - bob@ucu.ac.ug / password2");
    console.log("   - carol@ucu.ac.ug / password3");
    console.log("   - pop@ucu.ac.ug / test123");
    console.log("   - Mukisa23@ucu.ac.ug / mukisa123");
    console.log("=========================================");
    
    // Optional: Pre-fill for testing
    // usernameInput.value = "eve@ucu.ac.ug";
    // passwordInput.value = "password5";
    // roleInput.value = "ceo";
});