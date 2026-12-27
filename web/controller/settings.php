<?php

$template->append('postRelLinks', ['rel' => 'javascript', 'href' => '/js/main.js']);

// Update the Octopus account info in the database
try{
    $octopus = new Octopus($db, $settings);
    $octopusTariff = $octopus->getCurrentTariffFromAccount();
    $settings->set('electricity_product_code', $octopusTariff['electricity_product_code']);
    $settings->set('electricity_tariff_code', $octopusTariff['electricity_tariff_code']);
    $settings->set('electricity_meter_MPAN', $octopusTariff['supply'][0]['mpan']);
    // Get the last meter that is listed / installed
    $settings->set('electricity_meter_serial', $octopusTariff['supply'][0]['meters'][count($octopusTariff['supply'][0]['meters']) - 1]['serial_number']);
    $settings->set('is_setup', true);
    $settings->set('octopus_configured', true);
    // TODO: multiple meters and catch errors
}catch (Exception $e){
    // TODO: some error handling
    $settings->set('is_setup', false);
    $settings->set('octopus_configured', false);
}

$template->assign('api_key', maskString($settings->get('api_key', '')));
$template->assign('account_number', $settings->get('account_number', 'A-'));
$template->assign('electricity_meter_MPAN', $settings->get('electricity_meter_MPAN', ''));
$template->assign('electricity_meter_serial', $settings->get('electricity_meter_serial', ''));
$template->assign('electricity_product_code', $settings->get('electricity_product_code', ''));
$template->assign('electricity_tariff_code', $settings->get('electricity_tariff_code', ''));
$template->assign('octopus_configured', $settings->get('octopus_configured', false) ? 'active' : '');
$template->assign('settings_octopus_fetch_all_usage', $settings->get('fetch_all_data', '0'));

$template->assign('tuya_access_id', maskString($settings->get('tuya_access_id', '')));
$template->assign('tuya_secret', maskString($settings->get('tuya_secret', '')));
$template->assign('tuya_account_uid', maskString($settings->get('tuya_account_uid', '')));
$template->assign('tuya_api_status', $settings->get('tuya_configured', false) ? 'active' : '');
$template->assign('tuya_api_calls', $settings->get('tuya_api_calls_' . date('ym'), '0'));

$template->assign('save_tariff_data', $settings->get('save_tariff_data', false) ? 'checked' : '');
$template->assign('save_consumption_data', $settings->get('save_consumption_data', false) ? 'checked' : '');
$template->assign('save_standard_tariff_data', $settings->get('save_standard_tariff_data', false) ? 'checked' : '');
$template->assign('home_mini_live_data', $settings->get('home_mini_live_data', false) ? 'checked' : '');
$template->assign('data_butler_enabled', $settings->get('data_butler_enabled', false) ? 'checked' : '');
$template->assign('data_butler_status', $settings->get('data_butler_enabled', false) ? 'active' : '');
$template->assign('data_butler_job', 'Checking....');
