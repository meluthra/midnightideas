if (!Array.prototype.flatMap) {
    Array.prototype.flatMap = function (callback, thisArg) {
        var self = thisArg || this;
        if (this === null || this === undefined) {
            throw new TypeError('Array.prototype.flatMap called on null or undefined');
        }
        if (typeof callback !== 'function') {
            throw new TypeError(callback + ' is not a function');
        }
        var list = [];
        var o = Object(this);
        var len = o.length >>> 0;
        for (var k = 0; k < len; ++k) {
            if (k in o) {
                var part_list = callback.call(self, o[k], k, o);
                list = list.concat(part_list);
            }
        }
        return list;
    };
}

if (!Object.fromEntries) {
    Object.fromEntries = function (entries) {
        if (!entries || !entries[Symbol.iterator]) { throw new Error('Object.fromEntries() requires a single iterable argument'); }
        const obj = {};
        for (const [key, value] of entries) {
            obj[key] = value;
        }
        return obj;
    };
}

module.exports = {
    style: {
        postcss: {
            plugins: [
                require('@tailwindcss/postcss7-compat'),
                require('autoprefixer'),
            ],
        },
    },
};
