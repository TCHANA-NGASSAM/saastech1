<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'status' => 'error',
        'message' => 'Méthode non autorisée.'
    ]);
    exit;
}

$name = trim($_POST['name'] ?? '');
$email = trim($_POST['email'] ?? '');
$subject = trim($_POST['subject'] ?? '');
$message = trim($_POST['message'] ?? '');

if ($name === '' || $email === '' || $subject === '' || $message === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(422);
    echo json_encode([
        'status' => 'error',
        'message' => 'Veuillez remplir tous les champs correctement.'
    ]);
    exit;
}

$to = 'adrientchana2@outlook.com';
$safeSubject = '[Site CameroonIT] ' . preg_replace("/[\r\n]+/", ' ', $subject);
$safeName = preg_replace("/[\r\n]+/", ' ', $name);

$body = "Nouveau message depuis le formulaire de contact\n\n";
$body .= "Nom: {$safeName}\n";
$body .= "Email: {$email}\n";
$body .= "Sujet: {$subject}\n\n";
$body .= "Message:\n{$message}\n";

$headers = [
    'From: no-reply@cameroonit.cm',
    'Reply-To: ' . $email,
    'Content-Type: text/plain; charset=UTF-8'
];

$sent = @mail($to, $safeSubject, $body, implode("\r\n", $headers));

if (!$sent) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => "L'envoi a échoué. Réessayez plus tard."
    ]);
    exit;
}

echo json_encode([
    'status' => 'success',
    'message' => 'Merci, votre message a bien été envoyé.'
]);
