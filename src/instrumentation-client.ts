import {config} from "zod/v4/core";

// Avoid probing Function() in browsers with a production content security policy.
config({jitless:true});
