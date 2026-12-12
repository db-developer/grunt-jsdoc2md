## Modules

<dl>
<dt><a href="#module_golden">golden</a></dt>
<dd><p>The entry module of the golden-file fixture.</p>
</dd>
<dt><a href="#module_golden/shapes/circle">golden/shapes/circle</a></dt>
<dd><p>Geometric shapes of the golden-file fixture.</p>
</dd>
<dt><a href="#module_golden/util/math">golden/util/math</a></dt>
<dd><p>Arithmetic helpers of the golden-file fixture.</p>
</dd>
</dl>


<br><a name="module_golden"></a>

## golden
> The entry module of the golden-file fixture.


<br><a name="module_golden.describe"></a>

### golden.describe(radius) ⇒ <code>string</code>
> Describes a circle with the given radius.

**Returns**: <code>string</code> - A description such as `circle (r = 2, area = 12.57)`.  
**See**

- [Circle](#module_golden/shapes/circle..Circle) for the circle.
- [round](#module_golden/util/math.round) for the rounding.


| Param | Type | Description |
| --- | --- | --- |
| radius | <code>number</code> | The radius of the circle. |


<br><a name="module_golden/shapes/circle"></a>

## golden/shapes/circle
> Geometric shapes of the golden-file fixture.


* [golden/shapes/circle](#module_golden/shapes/circle)
    * [~Circle](#module_golden/shapes/circle..Circle)
        * [new Circle(radius)](#new_module_golden/shapes/circle..Circle_new)
        * [.radius](#module_golden/shapes/circle..Circle+radius) : <code>number</code>
        * [.area](#module_golden/shapes/circle..Circle+area) : <code>number</code>


<br><a name="module_golden/shapes/circle..Circle"></a>

### golden/shapes/circle~Circle
> A circle, given by its radius.


* [~Circle](#module_golden/shapes/circle..Circle)
    * [new Circle(radius)](#new_module_golden/shapes/circle..Circle_new)
    * [.radius](#module_golden/shapes/circle..Circle+radius) : <code>number</code>
    * [.area](#module_golden/shapes/circle..Circle+area) : <code>number</code>


<br><a name="new_module_golden/shapes/circle..Circle_new"></a>

#### new Circle(radius)
> Creates a circle.

**Throws**:

- <code>RangeError</code> If `radius` is negative.


| Param | Type | Description |
| --- | --- | --- |
| radius | <code>number</code> | The radius of the circle; must not be negative. |


<br><a name="module_golden/shapes/circle..Circle+radius"></a>

#### circle.radius : <code>number</code>
> The radius of the circle.


<br><a name="module_golden/shapes/circle..Circle+area"></a>

#### circle.area : <code>number</code>
> The area of the circle.


<br><a name="module_golden/util/math"></a>

## golden/util/math
> Arithmetic helpers of the golden-file fixture.


* [golden/util/math](#module_golden/util/math)
    * [.PI](#module_golden/util/math.PI) : <code>number</code>
    * [.round(value, [digits])](#module_golden/util/math.round) ⇒ <code>number</code>


<br><a name="module_golden/util/math.PI"></a>

### golden/util/math.PI : <code>number</code>
> The ratio of the circumference of a circle to its diameter.


<br><a name="module_golden/util/math.round"></a>

### golden/util/math.round(value, [digits]) ⇒ <code>number</code>
> Rounds a number to the given number of decimal places.

**Returns**: <code>number</code> - The rounded number.  

| Param | Type | Default | Description |
| --- | --- | --- | --- |
| value | <code>number</code> |  | The number to round. |
| [digits] | <code>number</code> | <code>0</code> | The number of decimal places. |


<!-- markdownlint-disable-file -->
