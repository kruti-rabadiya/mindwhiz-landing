<?php
/* ══════════════════════════════════════════
   MINDWHIZ — php/contact.php
   Handles contact form submission
   ══════════════════════════════════════════ */

header('Content-Type: application/json');
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Invalid request.']);
    exit;
}

$name    = trim($_POST['name'] ?? '');
$email   = trim($_POST['email'] ?? '');
$phone   = trim($_POST['phone'] ?? '');
$course  = trim($_POST['course'] ?? '');
$message = trim($_POST['message'] ?? '');

// Validate
if (empty($name) || empty($email)) {
    echo json_encode(['success' => false, 'message' => 'Name and Email are required.']);
    exit;
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'message' => 'Please enter a valid email address.']);
    exit;
}

// ---------------------------------------------------------
// Send Email via PHPMailer (Authenticated SMTP)
// ---------------------------------------------------------
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

// Require Composer autoload
require 'vendor/autoload.php';

$mail = new PHPMailer(true);

try {
    // Server settings
    $mail->isSMTP();
    $mail->Host       = defined('SMTP_HOST') ? SMTP_HOST : 'localhost';
    $mail->SMTPAuth   = true;
    $mail->Username   = defined('SMTP_USER') ? SMTP_USER : '';
    $mail->Password   = defined('SMTP_PASS') ? SMTP_PASS : '';
    
    // Choose encryption port intelligently
    $mail->Port = defined('SMTP_PORT') ? SMTP_PORT : 465;
    $mail->SMTPSecure = ($mail->Port == 465) ? PHPMailer::ENCRYPTION_SMTPS : PHPMailer::ENCRYPTION_STARTTLS;

    // Recipients
    $to = defined('CONTACT_EMAIL_ADMIN') ? CONTACT_EMAIL_ADMIN : 'info@mindwhiz.in';
    
    // Some SMTP providers (like Mailtrap) use usernames that aren't emails. 
    // We must manually set a valid 'From' address.
    $mail->setFrom('no-reply@mindwhiz.in', 'Mindwhiz Website');
    $mail->addAddress($to);
    $mail->addReplyTo($email, $name);

    // Content
    $mail->isHTML(false); // Send as Plain text for better deliverability
    $mail->Subject = 'New Website Enquiry from: ' . $name;
    
    $date = date('Y-m-d H:i:s');
    $emailBody = "You have received a new enquiry from the Mindwhiz website.\n\n";
    $emailBody .= "Date: $date\n";
    $emailBody .= "Name: $name\n";
    $emailBody .= "Email: $email\n";
    $emailBody .= "Phone: $phone\n";
    $emailBody .= "Course Interest: $course\n";
    $emailBody .= "Message:\n$message\n\n";
    $mail->Body = $emailBody;

    $mail->send();
    echo json_encode(['success' => true, 'message' => 'Message sent successfully!']);
} catch (Exception $e) {
    // If it fails, log the error but still tell the user to call
    error_log("Message could not be sent. Mailer Error: {$mail->ErrorInfo}");
    echo json_encode(['success' => false, 'message' => 'Failed to send message securely. Please call us directly at 9998196890.']);
}
?>
