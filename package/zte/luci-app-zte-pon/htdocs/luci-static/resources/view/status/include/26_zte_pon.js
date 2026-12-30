'use strict';
'require baseclass';
'require zte-pon.api as api';

function valueOrDash(value) {
	return (value === null || value === undefined || value === '') ? '-' : String(value);
}

function opticalValue(value, digits, unit) {
	if (value === null || value === undefined || value === '')
		return _('N/A');

	var num = Number(value);
	if (!isFinite(num))
		return _('N/A');

	return num.toFixed(digits) + ' ' + unit;
}

return baseclass.extend({
	title: _('Optical module'),

	load: function() {
		return api.execMgrJson('status-json', null);
	},

	render: function(status) {
		var drv = status && status.driver;

		if (!drv || typeof drv !== 'object') {
			return E('div', { 'class': 'alert-message warning' }, [
				_('PON status is unavailable.'),
				' ',
				E('a', { 'href': L.url('admin/network/zte-pon/status') }, _('Open PON status'))
			]);
		}

		var optical = (status.optical && typeof status.optical === 'object') ? status.optical : {};
		var losKnown = drv.rx_los !== undefined && drv.rx_los !== null && drv.rx_los !== '';
		var opticalLink = (!drv.present || !losKnown)
			? _('Unavailable')
			: (api.flagOn(drv.rx_los) ? _('No signal') : _('Signal present'));
		var rows = [
			[ _('PON mode'), drv.mode ? api.modeLabel(drv.mode) : '-' ],
			[ _('ONU state'), valueOrDash(drv.onu_state) ],
			[ _('Optical link / LOS'), opticalLink ],
			[ _('ONU-ID'), valueOrDash(drv.onu_id) ],
			[ _('RX optical power'), opticalValue(optical.rx_power_dbm, 2, 'dBm') ],
			[ _('TX optical power'), opticalValue(optical.tx_power_dbm, 2, 'dBm') ],
			[ _('Optical module temperature'), opticalValue(optical.temp_c, 1, '°C') ]
		];
		var table = E('table', { 'class': 'table' });

		rows.forEach(function(row) {
			table.appendChild(E('tr', { 'class': 'tr' }, [
				E('td', { 'class': 'td left' }, row[0]),
				E('td', { 'class': 'td left' }, row[1])
			]));
		});

		table.appendChild(E('tr', { 'class': 'tr' }, [
			E('td', { 'class': 'td left' }, _('PON management')),
			E('td', { 'class': 'td left' },
				E('a', { 'href': L.url('admin/network/zte-pon/status') }, _('Open PON status')))
		]));

		return table;
	}
});
