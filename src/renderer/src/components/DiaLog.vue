<!-- 申请好友的对话框 -->
<template>
  <div>
    <el-dialog
    :show-close="showClose"
    :draggable="false"
    :model-value="show"
    :close-on-click-model="false"
    :title="title"
    class="cust-dialog"
    :top="top+'px'"
    :width="width"
    @close="close">
        <div class="dialog-body" :style="{'max-height': maxHeight+'px',padding: padding+'px'}">
            <slot></slot>
        </div>
        <template v-if="(buttons&&buttons.length>0)||showCancel">
            <div class="dialog-footer">
                <el-button v-if="showCancel" @click="close" link>取消</el-button>
                <el-button v-for="button in buttons" :key="button.text" @click="button.click" :type="button.type||'primary'">{{button.text}}</el-button>
            </div>
        </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue'
const props = defineProps({
  title: {
    type: String,
  },
  width: {
    type: String,
    default: '30%',
  },
  show:{
  type:Boolean,
  default:false
  },
  showClose:{
    type:Boolean,
    default:true
  },
  showCancel:{
    type:Boolean,
    default:true
  },
  buttons:{
    type:Array,
  },
  top:{
    type:Number,
    default:100
  },
  padding:{
    type:Number,
    default:15
  },

})
const maxHeight=window.innerHeight-props.top-100
const emit=defineEmits()
const close=()=>{
    emit('close')
}
       
</script>

<style lang="scss" scoped>
.cust-dialog{
    .el-dialog__body{
        padding: 0;
    }
    .dialog__body{
       border-top:1px solid #ddd;
       border-bottom:1px solid #ddd;
       min-height:80px;
       overflow:auto;
       overflow-x:hidden;
    }
    .dialog-footer{
        text-align: right;
        padding: 5px 20px;
    }
}


</style>
