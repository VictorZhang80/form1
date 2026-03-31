const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const CDP = require('chrome-remote-interface');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(__dirname));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

let transporter;
if (process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD) {
    transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.GMAIL_USER,
            pass: process.env.GMAIL_APP_PASSWORD
        }
    });
} else {
    nodemailer.createTestAccount((err, account) => {
        if (err) return console.error('Failed to create testing account:', err);
        transporter = nodemailer.createTransport({
            host: account.smtp.host,
            port: account.smtp.port,
            secure: account.smtp.secure,
            auth: { user: account.user, pass: account.pass }
        });
    });
}

/**
 * Smart Browser Detection
 * Finds either Chrome or Edge on the system
 */
function findBrowser() {
    // 1. 针对 Linux (Oracle VPC) 的路径
    const linuxPath = '/usr/bin/google-chrome';
    if (process.platform === 'linux' && fs.existsSync(linuxPath)) {
        return linuxPath;
    }

    // 2. 针对 Windows 的路径 (保留原逻辑)
    const windowsPaths = [
        path.join(process.env.LOCALAPPDATA || '', 'Google/Chrome/Application/chrome.exe'),
        path.join(process.env.ProgramFiles || '', 'Google/Chrome/Application/chrome.exe'),
        'chrome.exe'
    ];

    for (const p of windowsPaths) {
        if (p && fs.existsSync(p)) return p;
    }

    return 'google-chrome'; // 最后的兜底
}
/**
 * Ultra-Thin PDF Generation via direct CDP
 */
async function generatePDF(htmlContent) {
    const chromePath = findBrowser();
    console.log('Using browser for PDF:', chromePath);
    const port = 9222;
    
    // 1. Launch Chrome Headless
    const chrome = spawn(chromePath, [
        '--headless',
        `--remote-debugging-port=${port}`,
        '--disable-gpu',
        '--no-sandbox',
        '--remote-allow-origins=*'
    ]);

    // Give it a moment to start
    await new Promise(resolve => setTimeout(resolve, 1500));

    let client;
    try {
        // 2. Connect via CDP
        client = await CDP({ port });
        const { Page, Runtime } = client;
        await Page.enable();
        await Runtime.enable();

        // 3. Get the correct Frame ID
        const { frameTree } = await Page.getFrameTree();
        const frameId = frameTree.frame.id;

        // 4. Load Content
        await Page.setDocumentContent({ frameId, html: htmlContent });
        
        // 5. Generate PDF
        const { data } = await Page.printToPDF({
            printBackground: true,
            marginTop: 0.4, marginBottom: 0.4,
            marginLeft: 0.4, marginRight: 0.4,
            paperWidth: 8.27, paperHeight: 11.69 // A4 in inches
        });

        return Buffer.from(data, 'base64');
    } finally {
        if (client) await client.close();
        chrome.kill();
    }
}

app.post('/api/submit', async (req, res) => {
    try {
        const formData = req.body;
        console.log('Received submission for:', formData.saleAddress);

        // 1. Prepare Template
        let htmlTemplate = fs.readFileSync(path.join(__dirname, 'pdf_template.html'), 'utf8');
        const placeholders = {
            '{{DATE}}': new Date().toLocaleString(),
            '{{signatureDate}}': new Date().toLocaleDateString(),
            ...formData
        };

        Object.entries(placeholders).forEach(([key, value]) => {
            const regex = new RegExp(`{{${key}}}`, 'g');
            htmlTemplate = htmlTemplate.replace(regex, value || 'N/A');
        });

        htmlTemplate = htmlTemplate.replace(/\{\{#if\s+(\w+)\}\}([\s\S]*?)\{\{\/if\}\}/g, (match, key, content) => {
            return formData[key] ? content : '';
        });

        // 2. Generate PDF via Thin CDP
        const pdfBuffer = await generatePDF(htmlTemplate);

        // 3. Send Email
        const mailOptions = {
            from: `"The Form 1 Company" <${process.env.GMAIL_USER || 'noreply@form1.net.au'}>`,
            to: formData.yourEmail || process.env.GMAIL_USER,
            cc: 'md@tel5.com.au',
            subject: 'Your Form 1 Search Authority Submission - PDF Record',
            text: `Thank you. Please find attached your completed Form 1 Search Authority for ${formData.saleAddress || 'the property'}.`,
            attachments: [
                {
                    filename: 'Form_1_Search_Authority.pdf',
                    content: pdfBuffer,
                    contentType: 'application/pdf'
                }
            ]
        };

        await transporter.sendMail(mailOptions);
        console.log('Email sent successfully via Ultra-Thin CDP');
        res.status(200).json({ success: true });

    } catch (error) {
        console.error('Error generating PDF or sending email:', error);
        res.status(500).json({ success: false, error: 'Failed to process submission.' });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`App running at http://localhost:${PORT}`);
});
