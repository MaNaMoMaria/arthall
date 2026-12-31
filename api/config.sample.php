<?php
/* Copy this file to config.php and choose a long password. Sharing stays off until config.php exists.
   config.php must never be put on GitHub. */
return [
  'password' => '',        // for admin.html, at least 12 characters
  'data' => '',            // where galleries are kept; empty = a folder called arthall-data NEXT TO the public folder, so nobody can open it directly
  'mb_per_artist' => 300,
];
