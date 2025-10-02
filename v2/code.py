def load(ctx, el):
    ":type el: hermes.Element.Element"
    # server side force this question to be optional always, no matter what.
    el.attr['optional'] = '1'

    recorded_time = el.parent.createTransient('float', grouping='rows',
        title='Total time spent',
        optional='1',
        size=10,
        label=el.attr['label'] + '_DQ_hidden',
        )
    if 'where' in el.attr:
        recorded_time.attr['where'] = el.attr['where']
    if ('shelftest:findability' in el.attr and el.attr['shelftest:findability'] == '0') or 'shelftest:findability' not in el.attr:
        recorded_time.attr['where'] = 'none'
    if 'cond' in el.attr:
        recorded_time.attr['cond'] = el.attr['cond']
    recorded_time.createTransient('row', label='r1', cdata='Total time')
    recorded_time.notifyEnd(el)
    recorded_time.moveAfter(el)
