document.addEventListener('DOMContentLoaded', () => {
    const navItems = document.querySelectorAll('.nav-item');
    const moduleContainer = document.getElementById('module-container');
    const pageTitle = document.getElementById('page-title');
    const pageSubtitle = document.getElementById('page-subtitle');
    const mobileToggle = document.querySelector('.mobile-toggle');
    const sidebar = document.querySelector('.sidebar');
    const voiceBtn = document.getElementById('voice-btn');

    const API = window.API_BASE_URL;

    // --- Firebase Auth & User Handling ---
    let currentUser = null;

    firebase.auth().onAuthStateChanged(async (user) => {
        if (localStorage.getItem('demo_mode') === 'true') {
            currentUser = { uid: 'demo_user', email: 'guest@demo.com' };
            updateUIWithUserData({ name: 'Guest Farmer', phone: '1234567890' });
            return;
        }
        if (!user) {
            window.location.href = 'auth.html';
        } else {
            currentUser = user;
            loadUserProfile(user.uid);
        }
    });

    async function loadUserProfile(uid) {
        const doc = await firebase.firestore().collection('users').doc(uid).get();
        if (doc.exists) {
            const data = doc.data();
            updateUIWithUserData(data);
        }
    }

    function updateUIWithUserData(data) {
        const nameElems = ['sidebar-name', 'header-name'];
        const emailElems = ['sidebar-email'];
        const avatarElems = ['sidebar-avatar', 'header-avatar'];

        nameElems.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.textContent = data.name || 'Farmer';
        });
        emailElems.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.textContent = currentUser.email.split('@')[0]; // or data.phone
        });
        avatarElems.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.textContent = (data.name || 'F')[0].toUpperCase();
            if (data.photoURL && el) {
                el.innerHTML = `<img src="${data.photoURL}" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">`;
            }
        });
    }

    // Logout Handling
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('demo_mode');
            firebase.auth().signOut().then(() => {
                window.location.href = 'auth.html';
            });
        });
    }

    // Firestore History Saving
    window.saveActivity = async function(type, data) {
        if (!currentUser) return;
        try {
            await firebase.firestore().collection('users').doc(currentUser.uid).collection(type).add({
                ...data,
                timestamp: firebase.firestore.FieldValue.serverTimestamp()
            });
            console.log(`Activity saved: ${type}`);
        } catch (e) {
            console.error("Error saving activity:", e);
        }
    };

    // Translation helper
    const t = (key) => {
        const lang = localStorage.getItem('user_lang') || 'en';
        return (window.translations[lang] && window.translations[lang][key]) || (window.translations['en'][key] || key);
    };

    // Detection for AI Chat
    const getSelectedLangCode = () => {
        const lang = localStorage.getItem('user_lang') || 'en';
        const mapping = {
            'ta': 'ta-IN', 'hi': 'hi-IN', 'te': 'te-IN', 'kn': 'kn-IN', 
            'ml': 'ml-IN', 'mr': 'mr-IN', 'bn': 'bn-IN', 'gu': 'gu-IN', 
            'pa': 'pa-IN', 'en': 'en-IN'
        };
        return mapping[lang] || 'en-IN';
    };

    // Modules Data Structure (Now using translation helper)
    const modules = {
        dashboard: {
            get title() { return t('title_system'); },
            get subtitle() { return t('subtitle_system'); },
            render: () => `
                <div class="dashboard-grid">
                    <div class="module-card card-green" onclick="document.querySelector('[data-module=\\'crop\\']').click()">
                        <div class="module-card-icon"><i class="ph ph-leaf"></i></div>
                        <h3>${t('crop')}</h3>
                        <p>${t('crop_reco_desc')}</p>
                    </div>

                    <div class="module-card card-red" onclick="document.querySelector('[data-module=\\'disease\\']').click()">
                        <div class="module-card-icon"><i class="ph ph-scan"></i></div>
                        <h3>${t('disease')}</h3>
                        <p>${t('disease_desc')}</p>
                    </div>

                    <div class="module-card card-blue" onclick="document.querySelector('[data-module=\\'weather\\']').click()">
                        <div class="module-card-icon"><i class="ph ph-cloud"></i></div>
                        <h3>${t('weather')}</h3>
                        <p>${t('weather_desc')}</p>
                    </div>

                    <div class="module-card card-orange" onclick="document.querySelector('[data-module=\\'mandi\\']').click()">
                        <div class="module-card-icon"><i class="ph ph-chart-line-up"></i></div>
                        <h3>${t('mandi')}</h3>
                        <p>${t('mandi_desc')}</p>
                    </div>

                    <div class="module-card card-pink" onclick="document.querySelector('[data-module=\\'analytics\\']').click()">
                        <div class="module-card-icon"><i class="ph ph-chart-bar"></i></div>
                        <h3>${t('analytics')}</h3>
                        <p>${t('analytics_desc')}</p>
                    </div>

                    <div class="module-card card-purple" onclick="document.querySelector('[data-module=\\'ai\\']').click()">
                        <div class="module-card-icon"><i class="ph ph-chat-circle-dots"></i></div>
                        <h3>${t('ai')}</h3>
                        <p>${t('ai_desc')}</p>
                    </div>
                </div>
            `,
            afterRender: () => {}
        },
        crop: {
            title: 'Crop Recommendation',
            subtitle: 'Enter your soil parameters and environmental conditions to get personalized crop recommendations',
            render: () => `
                <div class="grid-layout" style="grid-template-columns: 1.2fr 1fr;">
                    <div class="card" style="padding: 24px;">
                        <div class="half-grid">
                            <div class="form-group">
                                <label>Nitrogen (N) (mg/kg)</label>
                                <input type="number" id="n-val" class="form-control" value="50">
                            </div>
                            <div class="form-group">
                                <label>Phosphorus (P) (mg/kg)</label>
                                <input type="number" id="p-val" class="form-control" value="25">
                            </div>
                            <div class="form-group">
                                <label>Potassium (K) (mg/kg)</label>
                                <input type="number" id="k-val" class="form-control" value="30">
                            </div>
                            <div class="form-group">
                                <label>pH Level</label>
                                <input type="number" step="0.1" id="ph-val" class="form-control" value="6.5">
                            </div>
                        </div>
                        <div class="half-grid mt-4">
                            <div class="form-group">
                                <label>Temperature (&deg;C)</label>
                                <input type="number" id="temp-val" class="form-control" value="28">
                            </div>
                            <div class="form-group">
                                <label>Humidity (%)</label>
                                <input type="number" id="hum-val" class="form-control" value="70">
                            </div>
                        </div>
                        <div class="form-group mt-4">
                            <label>Rainfall (mm)</label>
                            <input type="number" id="rain-val" class="form-control" value="100">
                        </div>
                        <button class="btn-primary" onclick="window.fetchCropPrediction()">Get Recommendation</button>
                    </div>
                    <div id="prediction-result" class="card" style="display:none; text-align:center; padding:40px;">
                        <!-- Result injected here -->
                    </div>
                </div>
            `
        },
        disease: {
            title: 'Disease Detection',
            subtitle: 'Identify plant diseases using AI vision technology',
            render: () => `
                <div class="card" style="min-height: 400px; display:flex; padding: 40px; gap: 20px;">
                    <div style="flex:1; display:flex; flex-direction:column; gap:15px;">
                        <div class="upload-area" onclick="document.getElementById('leaf-upload').click()" style="padding: 40px;">
                            <i class="ph ph-upload-simple" style="font-size:32px; color:var(--primary); margin-bottom:10px;"></i>
                            <h3>Select Image</h3>
                            <p style="color:#666; font-size:12px;">Supports JPG, PNG</p>
                            <input type="file" id="leaf-upload" hidden onchange="window.handleImageUpload(event)">
                        </div>
                        <div style="text-align:center; color:#444; font-size:12px; font-weight:600;">OR</div>
                        <button class="btn-primary" onclick="window.openCamera()" style="margin:0;">
                            <i class="ph ph-camera"></i> Take Photo with Camera
                        </button>
                    </div>
                    <div id="disease-result-container" style="flex:1.5; display:none; padding-left:20px; border-left:1px solid #222;">
                        <!-- Result injected here -->
                    </div>
                </div>

                <div id="recovery-tracking" style="margin-top: 30px; display: none;">
                    <div class="card">
                        <div class="row-header">Recovery Tracking & Progress Log</div>
                        <p style="color: #666; font-size: 13px; margin-bottom: 20px;">Upload follow-up images to track how the disease is curing over time.</p>
                        
                        <div style="display: flex; gap: 15px; margin-bottom: 20px;">
                            <button class="btn-primary" style="margin: 0; flex: 1;" onclick="document.getElementById('recovery-upload').click()">
                                <i class="ph ph-plus-circle"></i> Log Progress Photo
                            </button>
                            <input type="file" id="recovery-upload" hidden onchange="window.addToRecoveryLog(event)">
                        </div>

                        <div id="recovery-history-list">
                            <!-- Recovery logs will appear here -->
                            <div style="text-align: center; padding: 20px; color: #444; border: 1px dashed #222; border-radius: 8px;">
                                No progress logs yet.
                            </div>
                        </div>
                    </div>
                </div>
            `
        },
        weather: {
            title: 'Weather Analysis',
            subtitle: 'Real-time weather data and farming advisories',
            render: () => `
                <div class="card" style="margin-bottom: 24px; padding:15px;">
                    <div class="flex-space">
                        <div>
                            <h2 style="font-size:32px; margin-bottom:5px;">28&deg;C</h2>
                            <p style="color:#aaa;">Partly Cloudy | Humidity: 65%</p>
                        </div>
                        <div style="text-align:right;">
                            <p style="font-weight:600; color:var(--primary);">Bengaluru, IN</p>
                            <p style="font-size:12px; color:#555;">Updated: 5m ago</p>
                        </div>
                    </div>
                </div>
                <div class="grid-layout" style="grid-template-columns: 1fr 1fr;">
                    <div class="card">
                        <div class="row-header">Spray Alert</div>
                        <div id="wx-fr" style="font-size:14px; color:#ddd;">Scanning window...</div>
                        <div id="wx-fc" style="font-size:13px; color:#666; margin-top:10px;">Checking conditions...</div>
                    </div>
                    <div class="card">
                        <div class="row-header">Precipitation Potential</div>
                        <div id="wx-rp" style="font-size:24px; font-weight:700; color: #0ea5e9;">0 mm</div>
                    </div>
                </div>
            `,
            afterRender: () => { window.runWeatherUIUpdate(); }
        },
        mandi: {
            title: 'Mandi Price Checker',
            subtitle: 'Check current market prices for commodities across different regions',
            render: () => `
                <div class="flex-space" style="margin-bottom:20px; gap:20px;">
                    <div style="flex:2;">
                        <input type="text" id="mandi-input" class="form-control" placeholder="Search commodity (e.g. Rice, Wheat)...">
                    </div>
                    <button class="btn-primary" style="margin:0; width:auto; padding:0 30px;" onclick="window.fetchMandiPrices()">Check Price</button>
                </div>
                <div class="stat-row">
                    <div class="stat-card" style="flex:1;">
                        <span class="stat-label">Min Price</span>
                        <span class="stat-value" id="m-min">-</span>
                    </div>
                    <div class="stat-card" style="flex:1;">
                        <span class="stat-label">Avg Price</span>
                        <span class="stat-value" id="m-avg" style="color:var(--primary);">-</span>
                    </div>
                    <div class="stat-card" style="flex:1;">
                        <span class="stat-label">Max Price</span>
                        <span class="stat-value" id="m-max">-</span>
                    </div>
                    <div class="stat-card" style="flex:1;">
                        <span class="stat-label">Trend</span>
                        <span class="stat-value" id="m-trend">-</span>
                    </div>
                </div>
                <div class="card" style="margin-top:20px;">
                    <table style="width:100%; text-align:left; border-collapse:collapse;">
                        <thead>
                            <tr style="color:#555; font-size:12px; border-bottom:1px solid #222;">
                                <th style="padding-bottom:10px;">COMMODITY</th>
                                <th style="padding-bottom:10px;">MARKET</th>
                                <th style="padding-bottom:10px;">MIN</th>
                                <th style="padding-bottom:10px;">MAX</th>
                                <th style="padding-bottom:10px;">MODAL</th>
                            </tr>
                        </thead>
                        <tbody id="mandi-tbody" style="font-size:14px; color:#aaa;">
                            <!-- Data rows -->
                        </tbody>
                    </table>
                </div>
            `
        },
        analytics: {
            title: 'Cultivex Price Analytics',
            subtitle: 'AI-driven market trends, price forecasting, and seasonal insights',
            render: () => `
                <div class="analytics-container" style="display:flex; flex-direction:column; gap:24px; padding-bottom:40px;">
                    
                    <!-- Search & Selection Header -->
                    <div class="card" style="padding:20px; border:1px solid #222; background:rgba(255,255,255,0.02); display:flex; justify-content:space-between; align-items:center; gap:20px;">
                        <div style="flex:1;">
                            <label style="display:block; font-size:11px; color:#666; font-weight:700; margin-bottom:8px; text-transform:uppercase;">Select Crop for Deep Analysis</label>
                            <select id="analytics-crop-select" class="form-control" style="max-width:300px; height:45px;" onchange="window.updateAnalyticsView(this.value)">
                                <option value="Rice">Rice (Paddy)</option>
                                <option value="Wheat">Wheat</option>
                                <option value="Maize">Maize (Corn)</option>
                                <option value="Jowar">Jowar (Sorghum)</option>
                                <option value="Bajra">Bajra (Pearl Millet)</option>
                                <option value="Ragi">Ragi (Finger Millet)</option>
                                <option value="Soybean">Soybean</option>
                                <option value="Groundnut">Groundnut</option>
                                <option value="Barley">Barley</option>
                            </select>
                        </div>
                        <div id="analytics-status" style="font-size:13px; color:#555;">
                            <i class="ph ph-clock"></i> Last updated: Just now
                        </div>
                    </div>

                    <!-- Top row cards -->
                    <div class="stat-row" style="display:grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap:20px;">
                        <div class="stat-card" style="background:#0d0d0d; border:1px solid #1a1a1a; padding:24px; border-radius:16px;">
                            <span class="stat-label" style="color:#666; font-size:12px; font-weight:700; text-transform:uppercase;">Current Price</span>
                            <span class="stat-value" id="a-current-price" style="display:block; font-size:28px; font-weight:800; color:#fff; margin-top:8px;">₹0</span>
                            <span class="stat-meta" style="color:#22c55e; font-size:12px;"><i class="ph ph-trend-up"></i> +2.4% this week</span>
                        </div>
                        <div class="stat-card" style="background:#0d0d0d; border:1px solid #1a1a1a; padding:24px; border-radius:16px;">
                            <span class="stat-label" style="color:#666; font-size:12px; font-weight:700; text-transform:uppercase;">Forecasted Avg</span>
                            <span class="stat-value" id="a-forecast-price" style="display:block; font-size:28px; font-weight:800; color:#f59e0b; margin-top:8px;">₹0</span>
                            <span class="stat-meta" style="color:#666; font-size:12px;">Next 30 Days</span>
                        </div>
                        <div class="stat-card" style="background:#0d0d0d; border:1px solid #1a1a1a; padding:24px; border-radius:16px;">
                            <span class="stat-label" style="color:#666; font-size:12px; font-weight:700; text-transform:uppercase;">AI Market Signal</span>
                            <span class="stat-value" id="a-signal" style="display:block; font-size:24px; font-weight:800; color:#22c55e; margin-top:8px;">STRONG BUY</span>
                            <span class="stat-meta" style="color:#666; font-size:12px;">High confidence</span>
                        </div>
                        <div class="stat-card" style="background:#0d0d0d; border:1px solid #1a1a1a; padding:24px; border-radius:16px;">
                            <span class="stat-label" style="color:#666; font-size:12px; font-weight:700; text-transform:uppercase;">Sowing Window</span>
                            <span class="stat-value" id="a-window" style="display:block; font-size:24px; font-weight:800; color:#0ea5e9; margin-top:8px;">June - July</span>
                            <span class="stat-meta" style="color:#666; font-size:12px;">Peak Monsoon</span>
                        </div>
                    </div>

                    <!-- Main Chart -->
                    <div class="card" style="padding:24px; border:1px solid #1a1a1a; background:#0d0d0d; border-radius:20px;">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:24px;">
                            <h3 style="color:white; font-size:18px; display:flex; align-items:center; gap:10px;">
                                <i class="ph ph-chart-line" style="color:#22c55e;"></i> Price Trend & 30-Day Forecast
                            </h3>
                            <div style="display:flex; gap:10px;">
                                <span style="display:flex; align-items:center; gap:6px; font-size:12px; color:#aaa;">
                                    <span style="width:12px; height:12px; background:#22c55e; border-radius:2px;"></span> History
                                </span>
                                <span style="display:flex; align-items:center; gap:6px; font-size:12px; color:#aaa;">
                                    <span style="width:12px; height:12px; background:#f59e0b; border-radius:2px; border:1px dashed #f59e0b;"></span> Forecast
                                </span>
                            </div>
                        </div>
                        <div style="height:350px; position:relative;">
                            <canvas id="mainAnalyticsChart"></canvas>
                        </div>
                    </div>

                    <!-- Dual Bottom Cards -->
                    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:24px;">
                        
                        <!-- Best Selling Markets -->
                        <div class="card" style="padding:24px;">
                            <h4 style="color:white; margin-bottom:20px; font-size:16px; display:flex; align-items:center; gap:8px;">
                                <i class="ph ph-storefront" style="color:#f59e0b;"></i> Best Markets to Sell
                            </h4>
                            <table style="width:100%; text-align:left; border-collapse:collapse;">
                                <thead>
                                    <tr style="color:#555; font-size:11px; border-bottom:1px solid #222;">
                                        <th style="padding-bottom:12px; text-transform:uppercase;">Mandi / Market Hub</th>
                                        <th style="padding-bottom:12px; text-transform:uppercase;">Distance</th>
                                        <th style="padding-bottom:12px; text-transform:uppercase;">Price Range</th>
                                        <th style="padding-bottom:12px; text-transform:uppercase;">Rating</th>
                                    </tr>
                                </thead>
                                <tbody id="a-market-table" style="font-size:13px; color:#aaa;">
                                    <!-- Rows populated by JS -->
                                </tbody>
                            </table>
                        </div>

                        <!-- AI Strategy Insights -->
                        <div class="card" style="padding:24px; background:linear-gradient(145deg, #0d0d0d 0%, #151515 100%);">
                            <h4 style="color:white; margin-bottom:20px; font-size:16px; display:flex; align-items:center; gap:8px;">
                                <i class="ph ph-lightbulb" style="color:#22c55e;"></i> AI Strategy Insights
                            </h4>
                            <div id="a-insights" style="display:flex; flex-direction:column; gap:16px;">
                                <!-- Insights populated by JS -->
                            </div>
                        </div>

                    </div>

                </div>
            `,
            afterRender: () => {
                window.updateAnalyticsView("Rice");
            }
        },
        ledger: {
            title: 'Farm Ledger — Profit Tracker',
            subtitle: 'Real-time profit/loss with live Mandi prices',
            render: () => `
                <div style="display:flex; flex-direction:column; gap:20px;">
                    
                    <!-- Live Mandi Price Card -->
                    <div class="card" style="padding:24px; border:1px solid #222;">
                        <h4 style="color:#f59e0b; margin-bottom:16px; display:flex; align-items:center; gap:8px;">
                            <i class="ph ph-storefront"></i> Live Mandi Price
                        </h4>
                        <div style="display:flex; gap:12px; align-items:flex-end;">
                            <div style="flex:1;">
                                <label style="display:block; font-size:12px; color:#666; font-weight:700; margin-bottom:8px; text-transform:uppercase;">CROP</label>
                                <select id="ledger-crop" class="form-control">
                                    <option value="Rice">Rice</option>
                                    <option value="Wheat">Wheat</option>
                                    <option value="Maize">Maize</option>
                                    <option value="Cotton">Cotton</option>
                                </select>
                            </div>
                            <button class="btn-primary" onclick="window.getLedgerPrice()" 
                                    style="margin:0; width:auto; background:#d97706; padding:0 30px; height:45px;">
                                <i class="ph ph-currency-circle-dollar"></i> Get Price
                            </button>
                        </div>
                        <div id="ledger-price-result" style="margin-top:15px; font-size:14px; color:#22c55e; font-weight:600; display:none;">
                            Current Market Price: ₹4,500/Quintal
                        </div>
                    </div>

                    <!-- Add Ledger Entry -->
                    <div class="card" style="padding:24px; border:1px solid #222;">
                        <h4 style="color:#f59e0b; margin-bottom:16px; display:flex; align-items:center; gap:8px;">
                            <i class="ph ph-plus-circle"></i> Add Ledger Entry
                        </h4>
                        <div style="display:grid; grid-template-columns: 1.5fr 1fr; gap:20px;">
                            <div>
                                <label style="display:block; font-size:12px; color:#666; font-weight:700; margin-bottom:8px; text-transform:uppercase;">DESCRIPTION</label>
                                <input type="text" id="ledger-desc" class="form-control" placeholder="e.g. Fertilizer cost">
                            </div>
                            <div>
                                <label style="display:block; font-size:12px; color:#666; font-weight:700; margin-bottom:8px; text-transform:uppercase;">AMOUNT (₹)</label>
                                <input type="number" id="ledger-amount" class="form-control" placeholder="e.g. 500">
                            </div>
                        </div>
                        <div style="display:flex; gap:12px; margin-top:20px;">
                            <button onclick="window.addLedgerEntry('income')" 
                                    style="background:#15803d; color:white; border:none; padding:10px 24px; border-radius:8px; font-weight:600; cursor:pointer; display:flex; align-items:center; gap:8px;">
                                <i class="ph ph-plus"></i> Income
                            </button>
                            <button onclick="window.addLedgerEntry('expense')" 
                                    style="background:#991b1b; color:white; border:none; padding:10px 24px; border-radius:8px; font-weight:600; cursor:pointer; display:flex; align-items:center; gap:8px;">
                                <i class="ph ph-minus"></i> Expense
                            </button>
                        </div>
                    </div>

                    <!-- Transactions List -->
                    <div class="card" style="padding:24px; border:1px solid #222;">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
                            <h4 style="color:#f59e0b; display:flex; align-items:center; gap:8px; margin:0;">
                                <i class="ph ph-receipt"></i> Transactions
                            </h4>
                            <div id="ledger-summary" style="padding:8px 16px; background:#000; border-radius:8px; border:1px solid #222;">
                                <span style="font-size:12px; color:#666; margin-right:10px;">Net Profit:</span>
                                <span id="ledger-total" style="font-weight:700; color:#fff;">₹0</span>
                            </div>
                        </div>
                        <div id="ledger-transactions" style="display:flex; flex-direction:column; gap:10px;">
                            <div style="text-align:center; padding:40px; color:#444;">
                                <i class="ph ph-files" style="font-size:32px; margin-bottom:10px;"></i>
                                <p>No transactions yet.</p>
                            </div>
                        </div>
                    </div>

                </div>
            `,
            afterRender: () => {
                window.renderLedger();
            }
        },
        ai: {
            title: 'Chat & Voice Assistant',
            subtitle: 'Ask any farming question in your native language',
            render: () => `
                <div class="card chat-container" style="background:#0f0f0f; border:none; border-top:1px solid #222; border-radius:0;">
                    <div class="chat-history" id="chat-box" style="padding:20px;">
                        <div style="display:flex; gap:12px; margin-bottom:20px;">
                            <div style="background:#457B3B; width:36px; height:36px; border-radius:50%; display:flex; justify-content:center; align-items:center; color:#fff;">
                                <i class="ph ph-robot"></i>
                            </div>
                            <div style="background:#151515; border:1px solid #222; padding:15px; border-radius:8px; font-size:14px; color:#ddd; max-width:80%;">
                                Namaste! I am your Cultivex AI Assistant. You can ask me about crop selection, disease treatments, fertilizer schedules, or market prices. How can I help you?
                            </div>
                        </div>
                    </div>
                    
                    <div style="display:flex; gap:10px; padding:20px; border-top:1px solid #222;">
                        <input type="text" id="ai-input" class="form-control" placeholder="Type your farming question here...">
                        <button class="btn-primary" style="margin:0; width:auto; padding:0 20px;" onclick="window.sendAIMessage()">
                            <i class="ph ph-paper-plane-right"></i>
                        </button>
                    </div>
                </div>
            `,
            afterRender: () => {
                document.getElementById('ai-input').addEventListener('keypress', e => {
                    if (e.key === 'Enter') window.sendAIMessage();
                });
            }
        },
        profile: {
            title: 'My Profile',
            subtitle: 'View and update your personal information',
            render: () => `
                <div class="profile-container">
                    <div class="profile-header">
                        <div class="profile-avatar-container">
                            <div class="profile-avatar" id="profile-avatar-large">F</div>
                            <label class="edit-avatar-btn" for="avatar-input">
                                <i class="ph ph-camera"></i>
                            </label>
                            <input type="file" id="avatar-input" hidden onchange="window.updateAvatar(event)">
                        </div>
                        <div class="profile-summary">
                            <h2 id="profile-name-display">Farmer User</h2>
                            <p id="profile-phone-display">+91 0000000000</p>
                            <span class="badge" style="background:var(--primary); color:white; padding:4px 12px; border-radius:4px; font-size:12px;">Active Member</span>
                        </div>
                    </div>

                    <div class="grid-layout">
                        <div class="card">
                            <h3 style="margin-bottom:20px;">Edit Information</h3>
                            <div class="form-group">
                                <label>Full Name</label>
                                <input type="text" id="edit-name" class="form-control">
                            </div>
                            <div class="form-group">
                                <label>Phone Number</label>
                                <input type="tel" id="edit-phone" class="form-control">
                            </div>
                            <div class="form-group">
                                <label>Location</label>
                                <input type="text" id="edit-location" class="form-control">
                            </div>
                            <button class="btn-primary" onclick="window.saveProfile()">Update Profile</button>
                        </div>

                        <div class="card">
                            <h3 style="margin-bottom:20px;">Security Management</h3>
                            <div class="form-group">
                                <label>New Password</label>
                                <input type="password" id="new-password" class="form-control" placeholder="Leave blank to keep current">
                            </div>
                            <button class="btn-primary dark" onclick="window.changePassword()">Update Password</button>
                            
                            <div style="margin-top:30px; padding-top:20px; border-top:1px solid #222;">
                                <h4 style="color:#ef4444; margin-bottom:10px;">Account Actions</h4>
                                <button class="btn-primary" style="background:#ef4444; border:none;" onclick="firebase.auth().signOut()">Logout from Device</button>
                            </div>
                        </div>
                    </div>
                </div>
            `,
            afterRender: async () => {
                if (!currentUser) return;
                const doc = await firebase.firestore().collection('users').doc(currentUser.uid).get();
                if (doc.exists) {
                    const data = doc.data();
                    document.getElementById('edit-name').value = data.name || '';
                    document.getElementById('edit-phone').value = data.phone || '';
                    document.getElementById('edit-location').value = data.location || '';
                    document.getElementById('profile-name-display').textContent = data.name || 'Farmer';
                    document.getElementById('profile-phone-display').textContent = data.phone || '';
                    
                    const avatar = document.getElementById('profile-avatar-large');
                    avatar.textContent = (data.name || 'F')[0].toUpperCase();
                    if (data.photoURL) {
                        avatar.innerHTML = `<img src="${data.photoURL}" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">`;
                    }
                }
            }
        },
        settings: {
            title: 'Settings',
            subtitle: 'Manage your app preferences and theme',
            render: () => `
                <div class="settings-container">
                    <div class="settings-section">
                        <h3 class="row-header">Appearance</h3>
                        <div class="settings-item">
                            <div class="settings-info">
                                <span class="settings-name">Light Theme</span>
                                <span class="settings-desc">Switch between dark and light mode</span>
                            </div>
                            <label class="switch">
                                <input type="checkbox" id="theme-toggle" onchange="window.toggleTheme(this.checked)">
                                <span class="slider"></span>
                            </label>
                        </div>
                    </div>

                    <div class="settings-section">
                        <h3 class="row-header">Language & Localization</h3>
                        <div class="settings-item">
                            <div class="settings-info">
                                <span class="settings-name">App Language</span>
                                <span class="settings-desc">Select your preferred language</span>
                            </div>
                            <select class="form-control" style="width:auto; height:35px; padding:0 10px;" onchange="window.setLanguage(this.value)">
                                <option value="en">English</option>
                                <option value="hi">Hindi (हिंदी)</option>
                                <option value="ta">Tamil (தமிழ்)</option>
                                <option value="te">Telugu (తెలుగు)</option>
                                <option value="mr">Marathi (मराठी)</option>
                            </select>
                        </div>
                    </div>

                    <div class="settings-section">
                        <h3 class="row-header">Notifications</h3>
                        <div class="settings-item">
                            <div class="settings-info">
                                <span class="settings-name">Alerts & Tips</span>
                                <span class="settings-desc">Receive farming tips and pest alerts</span>
                            </div>
                            <label class="switch">
                                <input type="checkbox" checked>
                                <span class="slider"></span>
                            </label>
                        </div>
                    </div>
                </div>
            `,
            afterRender: () => {
                const isLight = document.body.classList.contains('light-theme');
                document.getElementById('theme-toggle').checked = isLight;
            }
        }
    };

    function loadModule(moduleId) {
        moduleContainer.classList.remove('fade-enter');
        void moduleContainer.offsetWidth; // trigger reflow
        moduleContainer.classList.add('fade-enter');

        const module = modules[moduleId] || modules.dashboard;
        pageTitle.textContent = module.title;
        pageSubtitle.textContent = module.subtitle;
        moduleContainer.innerHTML = module.render();
        if (module.afterRender) module.afterRender();

        if (window.innerWidth <= 1024) {
            sidebar.classList.remove('active');
        }
    }

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            navItems.forEach(nav => nav.classList.remove('active'));
            const btn = e.currentTarget;
            btn.classList.add('active');
            loadModule(btn.getAttribute('data-module'));
        });
    });

    // Prediction functions
    window.fetchCropPrediction = async function() {
        const btn = document.querySelector('#module-container .btn-primary');
        const originalText = btn ? btn.innerHTML : '';
        if(btn) { btn.innerHTML = '<i class="ph ph-circle-notch-bold rotate"></i> Analyzing...'; btn.style.opacity = '0.7'; }

        const params = {
            n: parseFloat(document.getElementById('n-val').value),
            p: parseFloat(document.getElementById('p-val').value),
            k: parseFloat(document.getElementById('k-val').value),
            ph: parseFloat(document.getElementById('ph-val').value),
            temperature: parseFloat(document.getElementById('temp-val').value),
            humidity: parseFloat(document.getElementById('hum-val').value),
            rainfall: parseFloat(document.getElementById('rain-val').value),
            lat: 12.9716,
            lon: 77.5946
        };

        try {
            // ✅ FIX: Use analytics endpoint - has category, price, confidence
            const res = await fetch(`${API}/predict-crop-analytics`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(params)
            });
            const data = await res.json();
            console.log("Crop Analytics Response:", data);

            const cropName   = data.crop || "Unknown";
            const category   = data.category || "Food Grains";
            const curPrice   = data.current_price || 0;
            const weekPrice  = data.weekly_price || 0;
            const monthPrice = data.monthly_price || 0;
            const market     = data.best_market || "Local Mandi";

            // Confidence: simulate from price stability (since model doesn't return it)
            // Use historical price variance as proxy
            const histPrices = data.historical_prices || [];
            let confidence = 85; // default
            if (histPrices.length > 0) {
                const avg = histPrices.reduce((a,b) => a+b, 0) / histPrices.length;
                const variance = histPrices.reduce((a,b) => a + Math.pow(b-avg,2), 0) / histPrices.length;
                // Lower variance = higher confidence in prediction
                confidence = Math.min(97, Math.max(70, 95 - (variance / avg) * 10));
            }
            const confColor = confidence >= 85 ? '#22c55e' : confidence >= 70 ? '#f59e0b' : '#ef4444';

            // Category icon mapping
            const catIcons = {
                'Food Grains': 'ph-grain',
                'Fruits': 'ph-apple',
                'Vegetables & Others': 'ph-leaf'
            };
            const catIcon = catIcons[category] || 'ph-plant';

            const resultDiv = document.getElementById('prediction-result');
            resultDiv.style.display = 'block';
            resultDiv.innerHTML = `
                <div style="display:flex; flex-direction:column; gap:16px;">

                    <!-- Main Crop -->
                    <div style="display:flex; align-items:center; gap:16px; padding:20px;
                                background:#111; border-radius:10px; border:1px solid #1e3a1e;">
                        <div style="background:#457B3B; width:52px; height:52px; border-radius:12px;
                                    display:flex; justify-content:center; align-items:center; flex-shrink:0;">
                            <i class="ph ${catIcon}" style="font-size:26px; color:white;"></i>
                        </div>
                        <div style="text-align:left;">
                            <p style="color:#aaa; font-size:11px; margin-bottom:2px; text-transform:uppercase; letter-spacing:1px;">Recommended Crop</p>
                            <h2 style="color:white; font-size:30px; font-weight:800; margin:0;">${cropName}</h2>
                        </div>
                    </div>

                    <!-- Category + Market -->
                    <div style="display:flex; gap:10px;">
                        <div style="flex:1; background:#111; border-radius:8px; padding:14px; border:1px solid #222; text-align:left;">
                            <p style="color:#666; font-size:10px; margin-bottom:4px; text-transform:uppercase;">Category</p>
                            <p style="color:white; font-size:13px; font-weight:600;">${category}</p>
                        </div>
                        <div style="flex:2; background:#111; border-radius:8px; padding:14px; border:1px solid #222; text-align:left;">
                            <p style="color:#666; font-size:10px; margin-bottom:4px; text-transform:uppercase;">Best Market</p>
                            <p style="color:#22c55e; font-size:12px; font-weight:600;">${market}</p>
                        </div>
                    </div>

                    <!-- Confidence Bar -->
                    <div style="background:#111; border-radius:8px; padding:14px; border:1px solid #222;">
                        <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
                            <p style="color:#aaa; font-size:12px;">Confidence Score</p>
                            <p style="color:${confColor}; font-size:13px; font-weight:700;">${confidence.toFixed(0)}%</p>
                        </div>
                        <div style="background:#222; border-radius:999px; height:8px; overflow:hidden;">
                            <div style="width:${confidence.toFixed(0)}%; height:100%;
                                        background: linear-gradient(90deg, #457B3B, ${confColor});
                                        border-radius:999px; transition:width 1.2s ease;"></div>
                        </div>
                    </div>

                    <!-- Price Cards -->
                    <div style="display:flex; gap:10px;">
                        <div style="flex:1; background:#111; border-radius:8px; padding:14px; border:1px solid #222; text-align:center;">
                            <p style="color:#666; font-size:10px; margin-bottom:6px;">CURRENT</p>
                            <p style="color:#fff; font-size:16px; font-weight:700;">₹${curPrice}</p>
                            <p style="color:#555; font-size:10px;">/quintal</p>
                        </div>
                        <div style="flex:1; background:#111; border-radius:8px; padding:14px; border:1px solid #222; text-align:center;">
                            <p style="color:#666; font-size:10px; margin-bottom:6px;">WEEKLY</p>
                            <p style="color:#0ea5e9; font-size:16px; font-weight:700;">₹${weekPrice}</p>
                            <p style="color:#555; font-size:10px;">avg forecast</p>
                        </div>
                        <div style="flex:1; background:#111; border-radius:8px; padding:14px; border:1px solid #222; text-align:center;">
                            <p style="color:#666; font-size:10px; margin-bottom:6px;">MONTHLY</p>
                            <p style="color:#f59e0b; font-size:16px; font-weight:700;">₹${monthPrice}</p>
                            <p style="color:#555; font-size:10px;">avg forecast</p>
                        </div>
                    </div>

                    <!-- Soil Summary -->
                    <div style="background:#0d1a0d; border:1px solid #1a3a1a; border-radius:8px;
                                padding:14px; font-size:12px; color:#aaa; line-height:1.7; text-align:left;">
                        <i class="ph ph-test-tube" style="color:#457B3B;"></i>
                        NPK (${params.n}, ${params.p}, ${params.k}) · pH ${params.ph} ·
                        ${params.temperature}°C · ${params.humidity}% Humidity →
                        <strong style="color:#457B3B;">${cropName}</strong> is optimal for your land.
                    </div>
                </div>
            `;

        } catch(e) {
            console.error("Crop prediction error:", e);
            const resultDiv = document.getElementById('prediction-result');
            resultDiv.style.display = 'block';
            resultDiv.innerHTML = '<div style="color:#ef4444; padding:20px; text-align:center;"><i class="ph ph-wifi-slash" style="font-size:32px;"></i><br><br>Backend API offline.<br>Check if server is running!</div>';
        }

        if(btn) { btn.innerHTML = originalText; btn.style.opacity = '1'; }
    };

    // Camera Logic
    let cameraStream = null;

    window.openCamera = async function() {
        let overlay = document.getElementById('camera-overlay');
        if(!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'camera-overlay';
            overlay.className = 'camera-overlay';
            overlay.innerHTML = `
                <div class="camera-container">
                    <span class="camera-hint">Position the leaf clearly within the frame</span>
                    <video id="camera-video" autoplay playsinline></video>
                    <div class="camera-controls">
                        <button class="cam-btn btn-close-cam" onclick="window.closeCamera()">
                            <i class="ph ph-x"></i>
                        </button>
                        <button class="cam-btn btn-capture" onclick="window.capturePhoto()">
                            <i class="ph ph-camera"></i>
                        </button>
                    </div>
                    <canvas id="camera-canvas" style="display:none;"></canvas>
                </div>
            `;
            document.body.appendChild(overlay);
        }
        overlay.style.display = 'flex';

        try {
            cameraStream = await navigator.mediaDevices.getUserMedia({ 
                video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } } 
            });
            document.getElementById('camera-video').srcObject = cameraStream;
        } catch (err) {
            console.error("Camera Error:", err);
            alert("Camera access denied or not available. Please ensure you have granted camera permissions.");
            window.closeCamera();
        }
    };

    window.closeCamera = function() {
        if (cameraStream) {
            cameraStream.getTracks().forEach(track => track.stop());
            cameraStream = null;
        }
        const overlay = document.getElementById('camera-overlay');
        if (overlay) overlay.style.display = 'none';
    };

    window.capturePhoto = function() {
        const video = document.getElementById('camera-video');
        const canvas = document.getElementById('camera-canvas');
        const context = canvas.getContext('2d');

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(blob => {
            const file = new File([blob], "captured-leaf.png", { type: "image/png" });
            window.analyzeDisease(file);
            window.closeCamera();
        }, 'image/png');
    };

    window.handleImageUpload = function(e) {
        const file = e.target.files[0];
        if (file) window.analyzeDisease(file);
    };

    window.analyzeDisease = async function(file) {
        if (!file) return;

        const container = document.getElementById('disease-result-container');
        container.style.display = 'block';
        container.innerHTML = `
            <div style="display:flex; flex-direction:column; gap:10px; padding:20px;">
                <div style="display:flex; align-items:center; gap:12px; color:#aaa;">
                    <i class="ph ph-circle-notch-bold rotate" style="font-size:24px; color:var(--primary);"></i>
                    <span>AI scanning your leaf image...</span>
                </div>
            </div>`;

        // ── Save image to local history ──
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = async function(ev) {
            const imageDataUrl = ev.target.result;

            // Save to localStorage history
            const history = JSON.parse(localStorage.getItem('diseaseHistory') || '[]');

            const formData = new FormData();
            formData.append('file', file);
            formData.append('user_id', '1');

            try {
                const res = await fetch(`${API}/predict-disease`, { method: 'POST', body: formData });
                const data = await res.json();
                console.log("Disease Response:", data);

                const dName     = data.disease_name || data.disease || "Unknown Disease";
                // Handle confidence range 0-1 or 0-100
                let rawConf     = parseFloat(data.confidence || 0);
                const dConf     = rawConf > 1 ? rawConf : rawConf * 100;
                
                const dSeverity = data.severity || "Moderate";
                const dOrganic  = data.organic_treatment || data.organic || "Apply neem oil spray.";
                const dChemical = data.chemical_treatment || data.chemical || "Consult agricultural expert.";
                const isHealthy = dName.toLowerCase().includes('healthy');

                // ── Save scan to history ──
                history.unshift({
                    date       : new Date().toLocaleDateString('en-IN', {day:'numeric', month:'short', year:'numeric'}),
                    time       : new Date().toLocaleTimeString('en-IN', {hour:'2-digit', minute:'2-digit'}),
                    image      : imageDataUrl,
                    disease    : dName,
                    confidence : dConf,
                    severity   : dSeverity,
                    isHealthy  : isHealthy
                });
                // Keep only last 10 scans
                localStorage.setItem('diseaseHistory', JSON.stringify(history.slice(0, 10)));

                // ── Cure Steps Generator ──
                const cureSteps = generateCureSteps(dName, dSeverity, dOrganic, dChemical, isHealthy);

                const severityColor = {
                    'Low'    : '#22c55e',
                    'Moderate': '#f59e0b',
                    'High'   : '#ef4444',
                    'Severe' : '#dc2626'
                }[dSeverity] || '#f59e0b';

                container.innerHTML = `
                    <div style="display:flex; flex-direction:column; gap:16px;">

                        <!-- Diagnosis Card -->
                        <div class="card" style="padding:20px;">
                            <h3 style="color:white; margin-bottom:16px; font-size:16px;">
                                <i class="ph ph-stethoscope" style="color:var(--primary);"></i> 
                                Diagnosis Results
                            </h3>

                            <div style="background:${isHealthy ? 'rgba(34,197,94,0.05)' : 'rgba(239,68,68,0.05)'}; 
                                        border-left:4px solid ${isHealthy ? '#22c55e' : '#ef4444'}; 
                                        padding:16px; border-radius:0 8px 8px 0; margin-bottom:16px;">
                                <h4 style="color:${isHealthy ? '#22c55e' : '#ef4444'}; margin-bottom:4px; 
                                            display:flex; align-items:center; gap:8px; font-size:15px;">
                                    <i class="ph ph-${isHealthy ? 'check-circle' : 'warning-circle'}"></i> 
                                    ${dName}
                                </h4>
                                <p style="font-size:13px; color:#888; margin-bottom:6px;">
                                    Detected with <strong style="color:white;">${dConf.toFixed(1)}%</strong> confidence
                                </p>
                                <span style="background:${severityColor}22; color:${severityColor}; 
                                             padding:3px 10px; border-radius:20px; font-size:12px; font-weight:600;">
                                    ${dSeverity} Severity
                                </span>
                            </div>

                            ${isHealthy ? `
                                <div style="background:#0d1a0d; border:1px solid #1a3a1a; 
                                            border-radius:8px; padding:16px; text-align:center;">
                                    <i class="ph ph-leaf" style="font-size:32px; color:#22c55e;"></i>
                                    <p style="color:#22c55e; font-weight:600; margin-top:8px;">
                                        Your plant is healthy! Keep up the good care. 🌱
                                    </p>
                                </div>
                            ` : `
                                <!-- Treatment Cards -->
                                <div style="display:flex; flex-direction:column; gap:10px; margin-bottom:16px;">
                                    <div style="background:#111; padding:14px; border-radius:8px; 
                                                border-left:3px solid var(--primary);">
                                        <p style="color:var(--primary); font-size:12px; font-weight:700; 
                                                   margin-bottom:6px; text-transform:uppercase;">
                                            🌿 Organic Treatment
                                        </p>
                                        <p style="color:#ccc; font-size:13px; line-height:1.6;">${dOrganic}</p>
                                    </div>
                                    <div style="background:#111; padding:14px; border-radius:8px; 
                                                border-left:3px solid #ef4444;">
                                        <p style="color:#ef4444; font-size:12px; font-weight:700; 
                                                   margin-bottom:6px; text-transform:uppercase;">
                                            💊 Chemical Solution
                                        </p>
                                        <p style="color:#ccc; font-size:13px; line-height:1.6;">${dChemical}</p>
                                    </div>
                                </div>
                            `}
                        </div>

                        ${!isHealthy ? `
                        <!-- Step by Step Cure Instructions -->
                        <div class="card" style="padding:20px;">
                            <h3 style="color:white; margin-bottom:16px; font-size:16px;">
                                <i class="ph ph-list-checks" style="color:#f59e0b;"></i> 
                                Step-by-Step Cure Plan
                            </h3>
                            <div style="display:flex; flex-direction:column; gap:0;">
                                ${cureSteps.map((step, i) => `
                                    <div style="display:flex; gap:14px; padding:14px 0; 
                                                border-bottom:${i < cureSteps.length-1 ? '1px solid #1a1a1a' : 'none'};">
                                        <!-- Step number with timeline line -->
                                        <div style="display:flex; flex-direction:column; align-items:center; flex-shrink:0;">
                                            <div style="width:32px; height:32px; border-radius:50%; 
                                                        background:${step.color}22; border:2px solid ${step.color};
                                                        display:flex; align-items:center; justify-content:center;
                                                        font-size:13px; font-weight:700; color:${step.color};">
                                                ${i + 1}
                                            </div>
                                            ${i < cureSteps.length-1 ? `
                                                <div style="width:2px; flex:1; background:#1a1a1a; 
                                                            margin-top:4px; min-height:20px;"></div>
                                            ` : ''}
                                        </div>
                                        <!-- Step content -->
                                        <div style="flex:1; padding-top:4px;">
                                            <div style="display:flex; justify-content:space-between; 
                                                        align-items:center; margin-bottom:4px;">
                                                <p style="color:white; font-size:14px; font-weight:600;">
                                                    <i class="ph ${step.icon}" style="color:${step.color}; margin-right:6px;"></i>
                                                    ${step.title}
                                                </p>
                                                <span style="background:#1a1a1a; color:#666; 
                                                             padding:2px 8px; border-radius:10px; font-size:11px;">
                                                    ${step.timing}
                                                </span>
                                            </div>
                                            <p style="color:#aaa; font-size:13px; line-height:1.6;">
                                                ${step.description}
                                            </p>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>

                            <!-- New Re-check Diagnosis Button -->
                            <div style="margin-top:20px; padding-top:20px; border-top:1px solid #1a1a1a; text-align:center;">
                                <p style="color:#666; font-size:12px; margin-bottom:12px;">Completed all steps? Check if your plant is cured!</p>
                                <button onclick="document.getElementById('leaf-upload').click()" 
                                        style="background:var(--primary); color:white; border:none; 
                                               padding:12px 24px; border-radius:8px; font-weight:600; 
                                               cursor:pointer; display:flex; align-items:center; gap:8px; margin:0 auto;">
                                    <i class="ph ph-shield-check" style="font-size:18px;"></i>
                                    Check Recovery Diagnosis
                                </button>
                            </div>
                        </div>
                        ` : ''}

                        ${!isHealthy ? `
                        <!-- Scan History -->
                        <div class="card" style="padding:20px;">
                            <h3 style="color:white; margin-bottom:16px; font-size:16px;">
                                <i class="ph ph-clock-counter-clockwise" style="color:#0ea5e9;"></i> 
                                Cure Progress History
                            </h3>
                            ${renderScanHistory()}
                        </div>
                        ` : ''}

                        ${!isHealthy ? `
                        <!-- Cured Verification Card -->
                        <div class="card" style="padding:24px; border:2px dashed #22c55e44; background:rgba(34, 197, 94, 0.03);">
                            <div style="display:flex; align-items:flex-start; gap:16px;">
                                <div style="background:#22c55e22; width:48px; height:48px; border-radius:12px; display:flex; align-items:center; justify-content:center; color:#22c55e; flex-shrink:0;">
                                    <i class="ph ph-seal-check" style="font-size:28px;"></i>
                                </div>
                                <div style="flex:1;">
                                    <h3 style="color:white; font-size:17px; margin-bottom:6px;">Cured Verification Check</h3>
                                    <p style="color:#888; font-size:13px; margin-bottom:18px; line-height:1.5;">
                                        Is your plant showing signs of total recovery? Upload a photo here to perform a 
                                        <strong>Final Cured Diagnosis</strong> and confirm the health status.
                                    </p>
                                    <button onclick="document.getElementById('leaf-upload').click()" 
                                            style="background: #22c55e; color: white; border: none; padding: 12px 24px; 
                                                   border-radius: 8px; font-weight: 700; cursor: pointer; 
                                                   display: flex; align-items: center; gap: 10px; transition: 0.2s;">
                                        <i class="ph ph-upload-simple" style="font-size:20px;"></i>
                                        Upload for Cured Check
                                    </button>
                                </div>
                            </div>
                        </div>
                        ` : `
                        <!-- Success Reward Card -->
                        ${history.length > 1 && !history[1].isHealthy ? `
                        <div class="card" style="padding:24px; border:2px solid #22c55e; background:rgba(34, 197, 94, 0.1); text-align:center;">
                            <div style="font-size:40px; margin-bottom:15px;">🎉</div>
                            <h3 style="color:white; font-size:18px; margin-bottom:8px;">Crop Successfully Cured!</h3>
                            <p style="color:#22c55e; font-size:14px; font-weight:600;">
                                Excellent work! Your recovery plan was successful.
                            </p>
                            <p style="color:#888; font-size:12px; margin-top:10px;">
                                Your plant is now 100% healthy. You can clear your diagnosis history if needed.
                            </p>
                        </div>
                        ` : ''}
                        `}

                    </div>
                `;

            } catch(err) {
                console.error("AI Inference Error:", err);
                container.innerHTML = `
                    <div style="color:#ef4444; padding:20px; text-align:center;">
                        <i class="ph ph-wifi-slash" style="font-size:32px;"></i><br><br>
                        Error: Backend offline or model failed.<br>
                        <small style="color:#666;">Is server running?</small>
                    </div>`;
            }
        };
    };

    window.fetchMandiPrices = async function() {
        const crop = document.getElementById('mandi-input').value;
        try {
            const res = await fetch(`${API}/mandi-price?crop=${crop}`);
            const data = await res.json();
            document.getElementById('m-avg').innerText = '₹' + data.price_per_quintal;
            document.getElementById('m-min').innerText = '₹' + (data.price_per_quintal - 50);
            document.getElementById('m-max').innerText = '₹' + (data.price_per_quintal + 200);
            document.getElementById('m-trend').innerHTML = data.trend.includes('↗') ? 
                '<i class="ph ph-trend-up"></i> Upward' : '<i class="ph ph-trend-down"></i> Downward';
            
            document.getElementById('mandi-tbody').innerHTML = `
                <tr>
                    <td style="color:#fff;">${data.crop.toUpperCase()}</td>
                    <td>Local Mandi</td>
                    <td>${data.price_per_quintal - 50}</td>
                    <td>${data.price_per_quintal + 200}</td>
                    <td style="color:var(--primary);">${data.price_per_quintal}</td>
                </tr>
            `;
        } catch(e) {
            console.error('Mandi fetch failed');
        }
    };

    window.runWeatherUIUpdate = async function() {
        if('geolocation' in navigator) {
            navigator.geolocation.getCurrentPosition(async pos => {
                try {
                    const lat = pos.coords.latitude, lon = pos.coords.longitude;
                    const res = await fetch(`${API}/weather-advisor?lat=${lat}&lon=${lon}&threshold_mm=5`);
                    const d = await res.json();
                    document.getElementById('wx-rp').innerHTML = d.max_rain_48hr_mm + ' mm <i class="ph ph-cloud-rain"></i>';
                    document.getElementById('wx-fr').innerText = d.reason_en;
                    document.getElementById('wx-fc').innerText = d.should_reschedule ? 'Rain Expected. Reschedule treatments.' : 'Clear window available.';
                } catch(e) {}
            }, () => {});
        }
    };

    window.sendAIMessage = async function() {
        const input = document.getElementById('ai-input');
        const text  = input.value.trim();
        if (!text) return;

        // ✅ Default = 0 (no location) - don't hardcode Hosur!
        let lat = 0.0, lon = 0.0, city = "";

        if ('geolocation' in navigator) {
            try {
                const pos = await new Promise((res, rej) =>
                    navigator.geolocation.getCurrentPosition(res, rej, {timeout: 3000})
                );
                lat  = pos.coords.latitude;
                lon  = pos.coords.longitude;
                // Use existing helper if available or just leave empty
                if (typeof getCityName === 'function') {
                    city = await getCityName(lat, lon);
                }
                console.log("📍 Location:", city, lat, lon);
            } catch(e) {
                console.log("📍 Location denied - no location context");
            }
        }

        const box = document.getElementById('chat-box');
        box.innerHTML += `
            <div style="display:flex; gap:12px; margin-bottom:20px; flex-direction:row-reverse;">
                <div style="background:#1e1e1e; border:1px solid #333; padding:15px;
                            border-radius:8px; font-size:14px; color:#fff; max-width:80%;">
                    ${text}
                </div>
            </div>`;
        input.value = '';
        box.scrollTop = box.scrollHeight;

        const loadId = 'load-' + Date.now();
        box.innerHTML += `
            <div id="${loadId}" style="display:flex; gap:12px; margin-bottom:20px;">
                <div style="background:#457B3B; width:36px; height:36px; border-radius:50%;
                            display:flex; justify-content:center; align-items:center;
                            color:#fff; flex-shrink:0;">
                    <i class="ph ph-robot"></i>
                </div>
                <div style="background:#151515; border:1px solid #222; padding:15px;
                            border-radius:8px; font-size:14px; color:#666;">
                    <i class="ph ph-circle-notch-bold rotate"></i> Thinking...
                </div>
            </div>`;
        box.scrollTop = box.scrollHeight;

        try {
            const res = await fetch(`${API}/api/voice-chat`, {
                method : 'POST',
                headers: {'Content-Type': 'application/json'},
                body   : JSON.stringify({
                    message : text,
                    language: getSelectedLangCode() || 'en-IN',
                    lat     : lat,   // ✅ 0.0 if no permission
                    lon     : lon,   // ✅ 0.0 if no permission
                    city    : city   // ✅ "" if no permission
                })
            });
            const data = await res.json();
            document.getElementById(loadId)?.remove();

            const formatted = data.reply
                .replace(/\n\n/g, '<br><br>')
                .replace(/\n/g, '<br>')
                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                .replace(/\*(.*?)\*/g, '<em>$1</em>');

            box.innerHTML += `
                <div style="display:flex; gap:12px; margin-bottom:20px;">
                    <div style="background:#457B3B; width:36px; height:36px; border-radius:50%;
                                display:flex; justify-content:center; align-items:center;
                                color:#fff; flex-shrink:0;">
                        <i class="ph ph-robot"></i>
                    </div>
                    <div style="background:#151515; border:1px solid #222; padding:15px;
                                border-radius:8px; font-size:14px; color:#ddd;
                                max-width:80%; line-height:1.8;">
                        ${formatted}
                    </div>
                </div>`;
            box.scrollTop = box.scrollHeight;

        } catch(e) {
            document.getElementById(loadId)?.remove();
            box.innerHTML += `
                <div style="color:#ef4444; text-align:center; margin-bottom:15px;">
                    Network error. Is backend running?
                </div>`;
        }
    };

    // Flexible Sidebar Toggle (Works on Mobile and Desktop)
    if(mobileToggle && sidebar) {
        mobileToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            if (window.innerWidth <= 1024) {
                sidebar.classList.toggle('active');
            } else {
                sidebar.classList.toggle('collapsed');
            }
        });

        // Close mobile sidebar when clicking outside
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 1024 && sidebar.classList.contains('active') && !sidebar.contains(e.target)) {
                sidebar.classList.remove('active');
            }
        });
    }

    // ════════════════════════════════════════
    // VOICE ASSISTANT - Full Implementation
    // ════════════════════════════════════════

    window.initVoiceAssistant = function() {
        const voiceBtn = document.getElementById('voice-btn');
        if (!voiceBtn) return;

        // Check browser support
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            voiceBtn.title = "Voice not supported in this browser";
            voiceBtn.style.opacity = '0.4';
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.continuous    = false;
        recognition.interimResults = false;
        recognition.lang          = 'en-IN'; // Default English India

        let isListening = false;

        voiceBtn.addEventListener('click', () => {
            if (isListening) {
                recognition.stop();
                return;
            }
            recognition.lang = getSelectedLangCode();
            recognition.start();
        });

        // ── Listening Started ──
        recognition.onstart = () => {
            isListening = true;
            voiceBtn.style.background = '#ef4444'; // Red = recording
            voiceBtn.style.transform  = 'scale(1.2)';
            voiceBtn.innerHTML        = '<i class="ph ph-stop-circle"></i>';
            voiceBtn.title            = 'Listening... Click to stop';

            // Show listening indicator in chat if ai module is open
            const box = document.getElementById('chat-box');
            if (box) {
                box.innerHTML += `
                    <div id="voice-listening" style="display:flex; gap:10px; 
                         margin-bottom:15px; align-items:center;">
                        <div style="width:10px; height:10px; background:#ef4444; 
                                    border-radius:50%; animation: pulse 1s infinite;"></div>
                        <span style="color:#ef4444; font-size:13px;">Listening... Speak now!</span>
                    </div>
                `;
                box.scrollTop = box.scrollHeight;
            }
        };

        // ── Speech Detected ──
        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            console.log("Voice transcript:", transcript);

            // Remove listening indicator
            document.getElementById('voice-listening')?.remove();

            // ✅ Put text in input box and send!
            const aiModule = document.querySelector('[data-module="ai"]');
            
            // If not in AI module, switch to it first
            if (!document.getElementById('ai-input')) {
                // Navigate to AI chat module
                document.querySelectorAll('.nav-item').forEach(nav => {
                    nav.classList.remove('active');
                    if (nav.getAttribute('data-module') === 'ai') {
                        nav.classList.add('active');
                        nav.click();
                    }
                });

                // Wait for module to load then send
                setTimeout(() => {
                    const input = document.getElementById('ai-input');
                    if (input) {
                        input.value = transcript;
                        window.sendAIMessage();
                    }
                }, 500);
            } else {
                // Already in AI module - send directly
                const input = document.getElementById('ai-input');
                if (input) {
                    input.value = transcript;
                    window.sendAIMessage();
                }
            }
        };

        // ── Listening Stopped ──
        recognition.onend = () => {
            isListening = false;
            voiceBtn.style.background = '';
            voiceBtn.style.transform  = 'scale(1)';
            voiceBtn.innerHTML        = '<i class="ph ph-microphone"></i>';
            voiceBtn.title            = 'Voice Assistant';
            document.getElementById('voice-listening')?.remove();
        };

        // ── Error Handler ──
        recognition.onerror = (event) => {
            isListening = false;
            voiceBtn.style.background = '';
            voiceBtn.style.transform  = 'scale(1)';
            voiceBtn.innerHTML        = '<i class="ph ph-microphone"></i>';
            document.getElementById('voice-listening')?.remove();

            const errors = {
                'not-allowed'  : '⚠️ Mic permission denied! Browser settings la allow pannunga.',
                'no-speech'    : '🎤 No speech detected. Try again!',
                'network'      : '🌐 Network error. Check connection.',
                'aborted'      : '',  // User stopped - no message needed
            };

            const msg = errors[event.error] || `Voice error: ${event.error}`;
            if (msg) {
                const box = document.getElementById('chat-box');
                if (box) {
                    box.innerHTML += `
                        <div style="color:#f59e0b; text-align:center; 
                                    font-size:13px; margin-bottom:15px;">
                            ${msg}
                        </div>
                    `;
                }
            }
            console.error("Voice error:", event.error);
        };
    };

    // ── Auto-init voice on page load ──
    window.initVoiceAssistant();

    // Initial load
    loadModule('dashboard');

// ── Helper Functions for Disease Detection ──

// ── Cure Steps Generator ──
function generateCureSteps(diseaseName, severity, organic, chemical, isHealthy) {
    if (isHealthy) return [];

    const isLate   = diseaseName.toLowerCase().includes('late blight');
    const isEarly  = diseaseName.toLowerCase().includes('early blight');
    const isFungal = diseaseName.toLowerCase().includes('mildew') || 
                     diseaseName.toLowerCase().includes('rust') ||
                     diseaseName.toLowerCase().includes('mold');
    const isBact   = diseaseName.toLowerCase().includes('bacterial');
    const isVirus  = diseaseName.toLowerCase().includes('virus') || 
                     diseaseName.toLowerCase().includes('mosaic');

    return [
        {
            title      : 'Immediate Isolation',
            description: 'Remove and isolate heavily infected leaves/plants immediately. '
                       + 'Do not compost infected material — burn or bag it to stop spread.',
            timing     : 'Day 1',
            icon       : 'ph-warning',
            color      : '#ef4444'
        },
        {
            title      : 'Sanitize Tools',
            description: 'Clean all pruning tools with 70% alcohol or bleach solution '
                       + 'before and after use to prevent cross-contamination.',
            timing     : 'Day 1',
            icon       : 'ph-wrench',
            color      : '#f59e0b'
        },
        {
            title      : isVirus ? 'Vector Control' : 'First Spray Application',
            description: isVirus 
                ? 'Control aphids/whiteflies using neem oil spray (5ml/litre). '
                + 'These insects spread the virus. Apply in early morning.'
                : `Apply ${organic}. Spray on both sides of leaves. `
                + 'Best time: early morning or evening to avoid leaf burn.',
            timing     : 'Day 1-2',
            icon       : 'ph-drop',
            color      : '#22c55e'
        },
        {
            title      : 'Soil & Water Management',
            description: isFungal 
                ? 'Reduce overhead watering — water at base only. '
                + 'Improve air circulation by spacing plants. Avoid wet foliage overnight.'
                : 'Ensure proper drainage. Waterlogged soil increases disease spread. '
                + 'Water early morning so leaves dry during the day.',
            timing     : 'Day 2-3',
            icon       : 'ph-plant',
            color      : '#0ea5e9'
        },
        {
            title      : 'Chemical Treatment',
            description: `Apply ${chemical}. `
                       + 'Follow label dosage strictly. Wear gloves and mask during application. '
                       + 'Do not spray during rain or strong wind.',
            timing     : 'Day 3-4',
            icon       : 'ph-flask',
            color      : '#8b5cf6'
        },
        {
            title      : 'Monitor & Re-check',
            description: 'Inspect plants daily. Once treatment is complete, click the "Check Recovery Diagnosis" button below to confirm the cure. '
                       + 'If symptoms worsen after 5 days, consult local agricultural officer.',
            timing     : 'Day 5-7',
            icon       : 'ph-eye',
            color      : '#f59e0b'
        },
        {
            title      : 'Prevention for Future',
            description: 'After recovery, apply preventive spray every 2 weeks. '
                       + 'Maintain crop rotation. Avoid same crop in same soil for next season.',
            timing     : 'Week 2+',
            icon       : 'ph-shield-check',
            color      : '#22c55e'
        }
    ];
}

// ── Render Scan History ──
function renderScanHistory() {
    const history = JSON.parse(localStorage.getItem('diseaseHistory') || '[]');

    if (history.length === 0) {
        return `<p style="color:#555; font-size:13px; text-align:center; padding:20px 0;">
                    No scan history yet. Upload images regularly to track cure progress!
                </p>`;
    }

    return `
        <div style="display:flex; flex-direction:column; gap:10px;">
            ${history.map((scan, i) => `
                <div style="display:flex; gap:12px; align-items:center; 
                            padding:12px; background:#0a0a0a; border-radius:8px;
                            border:1px solid ${i === 0 ? '#1a3a1a' : '#111'};">
                    <!-- Thumbnail -->
                    <img src="${scan.image}" 
                         style="width:52px; height:52px; object-fit:cover; 
                                border-radius:6px; flex-shrink:0;"/>
                    <!-- Info -->
                    <div style="flex:1; min-width:0;">
                        <div style="display:flex; justify-content:space-between; 
                                    align-items:center; margin-bottom:3px;">
                            <p style="color:${scan.isHealthy ? '#22c55e' : '#ef4444'}; 
                                       font-size:13px; font-weight:600; 
                                       white-space:nowrap; overflow:hidden; 
                                       text-overflow:ellipsis; max-width:180px;">
                                ${scan.isHealthy ? '✅' : '⚠️'} ${scan.disease}
                            </p>
                            ${i === 0 ? `
                                <span style="background:#1a3a1a; color:#22c55e; 
                                             padding:2px 8px; border-radius:10px; 
                                             font-size:10px; flex-shrink:0;">
                                    Latest
                                </span>` : ''}
                        </div>
                        <p style="color:#555; font-size:11px;">
                            ${scan.date} · ${scan.time} · 
                            <span style="color:#666;">${scan.confidence.toFixed(1)}% confidence</span>
                        </p>
                    </div>
                    <!-- Severity badge -->
                    <div style="flex-shrink:0;">
                        <span style="font-size:11px; color:#666; 
                                     background:#111; padding:3px 8px; border-radius:10px;">
                            ${scan.severity}
                        </span>
                    </div>
                </div>
            `).join('')}
        </div>
        <button onclick="localStorage.removeItem('diseaseHistory'); 
                         document.querySelector('#disease-result-container .card:last-child')
                         .innerHTML = '<p style=color:#555;font-size:13px;text-align:center>History cleared!</p>'"
                style="margin-top:12px; background:transparent; border:1px solid #333; 
                       color:#555; padding:6px 16px; border-radius:6px; 
                       cursor:pointer; font-size:12px; width:100%;">
            Clear History
        </button>
    `;
}
// ── Farm Ledger Logic ───────────────────────

window.getLedgerPrice = async function() {
    const crop = document.getElementById('ledger-crop').value;
    const res = document.getElementById('ledger-price-result');
    res.style.display = 'block';
    res.innerHTML = `<i class="ph ph-circle-notch-bold rotate"></i> Fetching live price for ${crop}...`;
    
    // Simulate API delay
    await new Promise(r => setTimeout(r, 1500));
    
    // Random realistic price for simulation
    const prices = {
        'Rice': 4200, 'Wheat': 2800, 'Maize': 2100, 'Cotton': 6800
    };
    const base = prices[crop] || 3000;
    const variance = Math.floor(Math.random() * 400) - 200;
    const finalPrice = base + variance;

    res.style.color = '#22c55e';
    res.innerHTML = `✅ ${crop} Current Market Price: <strong>₹${finalPrice.toLocaleString()}/Quintal</strong>`;
};

window.addLedgerEntry = function(type) {
    const desc = document.getElementById('ledger-desc').value.trim();
    const amount = parseFloat(document.getElementById('ledger-amount').value);

    if(!desc || isNaN(amount)) {
        alert("Please enter description and amount!");
        return;
    }

    const entry = {
        id: Date.now(),
        desc: desc,
        amount: amount,
        type: type,
        date: new Date().toLocaleDateString('en-IN', {day:'numeric', month:'short'})
    };

    const history = JSON.parse(localStorage.getItem('farmLedger') || '[]');
    history.unshift(entry);
    localStorage.setItem('farmLedger', JSON.stringify(history));

    // Reset fields
    document.getElementById('ledger-desc').value = '';
    document.getElementById('ledger-amount').value = '';

    window.renderLedger();
};

window.renderLedger = function() {
    const container = document.getElementById('ledger-transactions');
    const totalEl = document.getElementById('ledger-total');
    if(!container) return;

    const history = JSON.parse(localStorage.getItem('farmLedger') || '[]');
    
    if(history.length === 0) {
        container.innerHTML = `
            <div style="text-align:center; padding:40px; color:#444;">
                <i class="ph ph-files" style="font-size:32px; margin-bottom:10px;"></i>
                <p>No transactions yet.</p>
            </div>`;
        totalEl.innerText = '₹0';
        totalEl.style.color = '#fff';
        return;
    }

    let net = 0;
    const html = history.map(item => {
        const isIncome = item.type === 'income';
        net += isIncome ? item.amount : -item.amount;
        
        return `
            <div style="display:flex; justify-content:space-between; align-items:center; 
                        padding:14px; background:#0f0f0f; border-radius:10px; border:1px solid #1a1a1a;">
                <div style="display:flex; gap:12px; align-items:center;">
                    <div style="width:36px; height:36px; border-radius:50%; 
                                background:${isIncome ? '#15803d22' : '#991b1b22'};
                                color:${isIncome ? '#22c55e' : '#ef4444'};
                                display:flex; align-items:center; justify-content:center; font-size:18px;">
                        <i class="ph ph-${isIncome ? 'arrow-up-right' : 'arrow-down-left'}"></i>
                    </div>
                    <div>
                        <p style="color:#fff; font-size:14px; font-weight:600; margin:0;">${item.desc}</p>
                        <p style="color:#555; font-size:11px; margin:0;">${item.date}</p>
                    </div>
                </div>
                <div style="text-align:right;">
                    <p style="color:${isIncome ? '#22c55e' : '#ef4444'}; font-size:15px; font-weight:700; margin:0;">
                        ${isIncome ? '+' : '-'} ₹${item.amount.toLocaleString()}
                    </p>
                    <button onclick="window.deleteLedgerEntry(${item.id})" 
                            style="background:transparent; border:none; color:#333; cursor:pointer; font-size:11px;">
                        Delete
                    </button>
                </div>
            </div>`;
    }).join('');

    container.innerHTML = html;
    totalEl.innerText = (net >= 0 ? '+' : '-') + ' ₹' + Math.abs(net).toLocaleString();
    totalEl.style.color = net >= 0 ? '#22c55e' : '#ef4444';
};

window.deleteLedgerEntry = function(id) {
    const history = JSON.parse(localStorage.getItem('farmLedger') || '[]');
    const filtered = history.filter(item => item.id !== id);
    localStorage.setItem('farmLedger', JSON.stringify(filtered));
    window.renderLedger();
};

window.updateAnalyticsView = async function(crop) {
    console.log("Fetching analytics for:", crop);
    const API = window.API_BASE_URL;
    
    // Show loading state
    const currentPriceEl = document.getElementById('a-current-price');
    if (currentPriceEl) currentPriceEl.innerHTML = '<i class="ph ph-circle-notch-bold rotate"></i>';

    const params = {
        n: 80, p: 40, k: 40, ph: 6.5,
        temperature: 28, humidity: 70, rainfall: 1500,
        lat: 12.9716, lon: 77.5946
    };

    try {
        const res = await fetch(`${API}/predict-crop-analytics`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(params)
        });
        const data = await res.json();
        
        // Update Stats
        document.getElementById('a-current-price').innerText = '₹' + data.current_price.toLocaleString();
        document.getElementById('a-forecast-price').innerText = '₹' + data.monthly_price.toLocaleString();
        
        const signalEl = document.getElementById('a-signal');
        const trend = data.forecast_prices[data.forecast_prices.length-1] > data.current_price;
        signalEl.innerText = trend ? 'BUY SIGNAL' : 'SELL SIGNAL';
        signalEl.style.color = trend ? '#22c55e' : '#ef4444';

        const windows = {
            'Rice': 'June - July',
            'Wheat': 'Oct - Nov',
            'Maize': 'June - July',
            'Soybean': 'June - July',
            'Default': 'Seasonal'
        };
        document.getElementById('a-window').innerText = windows[crop] || windows['Default'];

        // Insights Logic
        const insightsContainer = document.getElementById('a-insights');
        const insights = [
            { icon: 'ph-trend-up', color: '#22c55e', title: 'Best Selling Window', desc: 'Forecast indicates peak price around ' + data.forecast_dates[data.forecast_dates.length-1] + '.' },
            { icon: 'ph-warning-circle', color: '#f59e0b', title: 'Price Stability', desc: 'Market volatility is low for ' + crop + '. Stable returns expected.' },
            { icon: 'ph-newspaper', color: '#0ea5e9', title: 'Market Sentiment', desc: 'High demand in neighboring districts. Consider inter-state transport.' },
            { icon: 'ph-currency-circle-dollar', color: '#d946ef', title: 'Government MSP', desc: 'Current market price is ' + (data.current_price > 2100 ? 'above' : 'near') + ' standard MSP levels.' }
        ];
        
        insightsContainer.innerHTML = insights.map(i => `
            <div style="display:flex; gap:12px; align-items:flex-start;">
                <div style="background:${i.color}22; padding:8px; border-radius:8px; color:${i.color}; flex-shrink:0;">
                    <i class="ph ${i.icon}" style="font-size:18px;"></i>
                </div>
                <div>
                    <p style="color:white; font-size:14px; font-weight:600; margin:0;">${i.title}</p>
                    <p style="color:#777; font-size:12px; margin:2px 0 0 0; line-height:1.4;">${i.desc}</p>
                </div>
            </div>
        `).join('');

        // Markets Table (Simulated from actual best_market)
        const markets = [
            { name: data.best_market, dist: 'Selected', price: '₹' + data.current_price.toLocaleString(), rating: '⭐⭐⭐⭐⭐' },
            { name: 'Bangalore APMC', dist: '45 km', price: '₹' + (data.current_price + 45).toLocaleString(), rating: '⭐⭐⭐⭐' },
            { name: 'Hosur Local Mandi', dist: '12 km', price: '₹' + (data.current_price - 30).toLocaleString(), rating: '⭐⭐⭐⭐⭐' },
            { name: 'Tumkur Trading Hub', dist: '85 km', price: '₹' + (data.current_price + 110).toLocaleString(), rating: '⭐⭐⭐' },
            { name: 'Farmer Warehouse', dist: '5 km', price: '₹' + (data.current_price - 10).toLocaleString(), rating: '⭐⭐⭐⭐' }
        ];
        document.getElementById('a-market-table').innerHTML = markets.map(m => `
            <tr style="border-bottom:1px solid #111;">
                <td style="padding:12px 0; color:white; font-weight:600;">${m.name}</td>
                <td style="color:#666;">${m.dist}</td>
                <td style="color:#22c55e; font-weight:700;">${m.price}</td>
                <td style="letter-spacing:1px; font-size:10px; color:#f59e0b;">${m.rating}</td>
            </tr>
        `).join('');

        // Chart Rendering
        const canvas = document.getElementById('mainAnalyticsChart');
        if(canvas && window.Chart) {
            if (window.analyticsChartInstance) window.analyticsChartInstance.destroy();
            
            const labels = [...data.historical_dates.slice(-15), ...data.forecast_dates];
            const histData = [...data.historical_prices.slice(-15)];
            const foreData = [...new Array(histData.length).fill(null), ...data.forecast_prices];
            
            window.analyticsChartInstance = new Chart(canvas, {
                type: 'line',
                data: {
                    labels: labels.map(d => {
                        const date = new Date(d);
                        return date.toLocaleDateString('en-IN', {day:'numeric', month:'short'});
                    }),
                    datasets: [
                        {
                            label: 'Historical Price',
                            data: histData,
                            borderColor: '#22c55e',
                            backgroundColor: 'rgba(34, 197, 94, 0.1)',
                            fill: true,
                            tension: 0.4,
                            pointRadius: 3,
                            pointBackgroundColor: '#22c55e'
                        },
                        {
                            label: 'Forecast',
                            data: foreData,
                            borderColor: '#f59e0b',
                            borderDash: [5, 5],
                            tension: 0.4,
                            pointRadius: 0
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    interaction: { mode: 'index', intersect: false },
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            backgroundColor: '#000',
                            titleColor: '#fff',
                            bodyColor: '#aaa',
                            borderColor: '#333',
                            borderWidth: 1,
                            padding: 12
                        }
                    },
                    scales: {
                        y: {
                            grid: { color: 'rgba(255,255,255,0.05)' },
                            ticks: { color: '#555', font: { size: 10 } }
                        },
                        x: {
                            grid: { display: false },
                            ticks: { color: '#555', font: { size: 10 }, maxRotation: 0 }
                        }
                    }
                }
            });
        }

    } catch(e) {
        console.error("Analytics Error:", e);
        if (currentPriceEl) currentPriceEl.innerText = "Error";
    }
};

    // --- UI Helper Functions ---
    window.toggleTheme = (isLight) => {
        if (isLight) {
            document.body.classList.add('light-theme');
            localStorage.setItem('theme', 'light');
        } else {
            document.body.classList.remove('light-theme');
            localStorage.setItem('theme', 'dark');
        }
    };

    window.setLanguage = (lang) => {
        const combo = document.querySelector('.goog-te-combo');
        if (combo) {
            combo.value = lang;
            combo.dispatchEvent(new Event('change'));
        }
    };

    window.saveProfile = async () => {
        if (!currentUser) return;
        const name = document.getElementById('edit-name').value;
        const phone = document.getElementById('edit-phone').value;
        const location = document.getElementById('edit-location').value;

        try {
            await firebase.firestore().collection('users').doc(currentUser.uid).update({
                name, phone, location
            });
            alert('Profile updated successfully!');
            loadUserProfile(currentUser.uid);
        } catch (e) {
            console.error(e);
            alert('Error updating profile.');
        }
    };

    window.changePassword = async () => {
        const newPass = document.getElementById('new-password').value;
        if (!newPass) return;
        try {
            await currentUser.updatePassword(newPass);
            alert('Password changed successfully!');
            document.getElementById('new-password').value = '';
        } catch (e) {
            alert('Error: ' + e.message);
        }
    };

    window.updateAvatar = async (event) => {
        const file = event.target.files[0];
        if (!file || !currentUser) return;
        
        // In a real app, we'd upload to Firebase Storage
        // For this demo, we'll use a data URL and store in Firestore/Auth
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = async (e) => {
            const photoURL = e.target.result;
            try {
                await firebase.firestore().collection('users').doc(currentUser.uid).update({ photoURL });
                await currentUser.updateProfile({ photoURL });
                loadUserProfile(currentUser.uid);
                alert('Avatar updated!');
            } catch (err) {
                console.error(err);
            }
        };
    };

    // Load saved theme
    if (localStorage.getItem('theme') === 'light') {
        window.toggleTheme(true);
    }

    // --- Integrating Activity Tracking ---
    // (We wrap existing functions to include Firestore saving)

    const originalFetchCrop = window.fetchCropPrediction;
    window.fetchCropPrediction = async function() {
        await originalFetchCrop();
        const resDiv = document.getElementById('prediction-result');
        if (resDiv && resDiv.style.display !== 'none') {
            const crop = resDiv.querySelector('h2').textContent;
            window.saveActivity('cropSearchHistory', { crop, params: {
                n: document.getElementById('n-val').value,
                p: document.getElementById('p-val').value,
                k: document.getElementById('k-val').value
            }});
        }
    };

    const originalAnalyzeDisease = window.analyzeDisease;
    window.analyzeDisease = async function(file) {
        await originalAnalyzeDisease(file);
        const history = JSON.parse(localStorage.getItem('diseaseHistory') || '[]');
        if (history.length > 0) {
            window.saveActivity('diseaseScanRecords', history[0]);
        }
    };

    const originalSendAI = window.sendAIMessage;
    window.sendAIMessage = async function() {
        const msg = document.getElementById('ai-input').value;
        await originalSendAI();
        if (msg) {
            window.saveActivity('aiChatHistory', { message: msg, timestamp: new Date() });
        }
    };

    const originalAddLedger = window.addLedgerEntry;
    window.addLedgerEntry = function(type) {
        originalAddLedger(type);
        const history = JSON.parse(localStorage.getItem('farmLedger') || '[]');
        if (history.length > 0) {
            window.saveActivity('userFarmingActivities', history[0]);
        }
    };
});
