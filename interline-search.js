(function () {
    const input = document.getElementById('searchInput');
    const answers = document.getElementById('carrierAnswers');
    const feedback = document.getElementById('carrierFeedback');
    function element(tag, value) {
        const node = document.createElement(tag);
        node.textContent = value;
        return node;
    }
    function compactName(value) {
        return (value || '').toLowerCase().replace(/\s+/g, '');
    }
    function resetAnswers() {
        answers.replaceChildren();
        answers.hidden = true;
        feedback.textContent = '';
    }
    function renderAnswers() {
        const query = input.value.trim().toLowerCase();
        resetAnswers();
        if (!query) return;
        const carriers = getUniqueInterlineCarriers();
        const exact = carriers.find(row => row.code.toLowerCase() === query ||
            [row.carrier, row.searchAlias].some(name => compactName(name) === compactName(query)));
        const matches = exact ? [exact] : carriers.filter(row =>
            [row.carrier, row.searchAlias, row.code, row.remarks].some(value => (value || '').toLowerCase().includes(query))
        ).sort((a, b) => a.carrier.localeCompare(b.carrier));
        if (!matches.length) feedback.textContent = 'No match. Try the airline name or its two-character code.';
        answers.hidden = matches.length === 0;
        for (const row of matches) {
            const card = document.createElement('article');
            card.append(element('h3', row.carrier + (row.code === '—' ? '' : ' (' + row.code + ')')));
            if (row.code === '9B') {
                card.append(element('p', 'Onward connection by DB Rail. Confirm where to collect checked bags for this itinerary and check the rail travel documents before boarding the train.'));
                answers.append(card);
                continue;
            }
            if (row.type === 'Ticketing Partner') {
                card.append(element('p', 'Confirm baggage transfer and onward boarding pass collection with the operating airline.'));
                if (row.remarks) card.append(element('p', row.remarks));
                answers.append(card);
                continue;
            }
            const facts = document.createElement('dl');
            const bag = {YES: 'To final destination', NO: 'Collect in Dubai', Conditional: 'Subject to eligibility and fee'};
            const bp = row.throughCheckInBp === 'YES' ? 'At origin' :
                row.bpAtTransfer === 'YES' ? 'At the transfer desk' :
                row.throughCheckInBag === 'NO' && row.bpAtTransfer === 'NO' ? 'At onward check-in' : 'Confirm with the airline';
            facts.append(element('dt', 'Checked bags'), element('dd', bag[row.throughCheckInBag] || 'Confirm with the airline'),
                element('dt', 'Boarding pass'), element('dd', row.code === 'EK' ? 'At origin or in Dubai' : bp));
            card.append(facts);
            const note = (row.remarks || '').replace(/(?:IET Activation|IATCI activation)[^.]*(?:\.\s*|$)/i, '').trim();
            if (note) card.append(element('p', note));
            answers.append(card);
        }
    }
    document.getElementById('clearBtn').addEventListener('click', resetAnswers);
    input.addEventListener('search', renderAnswers);
    input.addEventListener('input', () => {
        if (document.getElementById('tabInterline').getAttribute('aria-pressed') === 'true') renderAnswers();
    });
    document.getElementById('tabInterline').addEventListener('click', () => queueMicrotask(renderAnswers));
})();
