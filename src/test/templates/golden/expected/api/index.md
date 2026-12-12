
<br><a name="module_golden"></a>

## golden
> The entry module of the golden-file fixture.


* [golden](#module_golden)
    * [.describe(radius)](#module_golden.describe) ⇒ <code>string</code>
    * [.create(radii)](#module_golden.create) ⇒ [<code>Array.&lt;Circle&gt;</code>](shapes/circle.md#module_golden/shapes/circle..Circle)


<br><a name="module_golden.describe"></a>

### golden.describe(radius) ⇒ <code>string</code>
> Describes a circle with the given radius.

**Returns**: <code>string</code> - A description such as `circle (r = 2, area = 12.57)`.  
**See**

- [Circle](shapes/circle.md#module_golden/shapes/circle..Circle) for the circle.
- [round](util/math.md#module_golden/util/math.round) for the rounding.


| Param | Type | Description |
| --- | --- | --- |
| radius | <code>number</code> | The radius of the circle. |


<br><a name="module_golden.create"></a>

### golden.create(radii) ⇒ [<code>Array.&lt;Circle&gt;</code>](shapes/circle.md#module_golden/shapes/circle..Circle)
> Creates circles with the given radii.

**Returns**: [<code>Array.&lt;Circle&gt;</code>](shapes/circle.md#module_golden/shapes/circle..Circle) - The circles, in the order of `radii`.  

| Param | Type | Description |
| --- | --- | --- |
| radii | <code>Array.&lt;number&gt;</code> | The radii of the circles. |


<!-- markdownlint-disable-file -->
