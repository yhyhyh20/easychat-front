import Mock from 'mockjs'

const testCases = {
  // 搜索自己
  'U10001': {
    code: 200,
    data: {
      contactId: 'U10001',
      contactType: 'USER',
      nickName: '我自己',
      avatar: 'https://example.com/avatar/self.jpg',
      status: 5, // 特殊状态码表示自己
      lastActive: '刚刚在线'
    }
  },
  // 正常用户（未添加）
  'U20001': {
    code: 200,
    data: {
      contactId: 'U20001',
      contactType: 'USER',
      nickName: '张三',
      avatar: 'https://example.com/avatar/user1.jpg',
      status: null,
      gender: 1,
      age: 28,
      location: '北京'
    }
  },
  // 已添加好友
  'U20002': {
    code: 200,
    data: {
      contactId: 'U20002',
      contactType: 'USER',
      nickName: '李四',
      avatar: 'https://example.com/avatar/user2.jpg',
      status: 1,
      remark: '同事',
      tags: ['IT', '摄影']
    }
  },
  // 被拉黑的用户
  'U20003': {
    code: 200,
    data: {
      contactId: 'U20003',
      contactType: 'USER',
      nickName: '黑名单用户',
      avatar: 'https://example.com/avatar/blocked.jpg',
      status: 5,
      blockTime: '2023-08-20 14:30:00'
    }
  },
  // 群组
  'G30001': {
    code: 200,
    data: {
      contactId: 'G30001',
      contactType: 'GROUP',
      nickName: '前端开发群',
      avatar: 'https://example.com/avatar/group1.jpg',
      status: 3,
      members: 152,
      announcement: '欢迎交流前端技术！',
      ownerId: 'U10001'
    }
  }
};
// 验证码接口
Mock.mock('/api/account/checkCode', 'post', {
  code: 200,
  data: { code: '123456' }
});

//登录接口
// Mock.mock('/api/account/login', 'post',()=>{
//   console.log('登录接口')
//   return;
// })
Mock.mock('/api/account/login', 'post', {
  code: 200,
  success: 'true',
  data: {
  id:1,  
  },
}
);


// 退出登录接口
Mock.mock('/api/account/logout', 'post', {
  code: 200,
  data: {}
});

// 注册接口
Mock.mock('/api/account/register', 'post', {
  code: 200,
  data: {
      userId: '@id'
  }
});

// 发送邮件验证码
Mock.mock('/api/account/sendEmailCode', 'post', {
  code: 200,
  data: {
      message: '验证码已发送至您的邮箱'
  }
});

//获取搜索信息
Mock.mock('/api/video/search', 'post', function(options) {
  // console.log(options)
  const contactId = options.body.split('D=')[1];
  // console.log(contactId)
  // 不同测试场景
  return testCases[contactId] ;
});

//添加好友申请
Mock.mock('/api/group/applyAdd','post',function(options){
  const contactId1 = options.body.split('D=')[1];
  // console.log('1',contactId1)
  // const contactId=contactId1.slice(0,6)
  return testCases[contactId1];
})
// 加载联系人列表（好友/群）
Mock.mock('/api/contact/loadContact', 'post', function(options) {
  // const contactType = options.body.split('D=')[1];
  const contactStatus=null
  const data= [
    {
        contactId: 'U20001',
        contactType: 'USER',
        nickName: '张三',
        avatar: 'https://example.com/avatar/user1.jpg',
        contactStatus:1,
    },
    {
        contactId: 'G3001',
        contactType: 'GROUP',
        groupName: '技术交流群',
        contactStatus:1,
    }
];
return {
  contactStatus:1,
    code: 200,
    data: data,
    msg: 'success'
}
});

// 获取单个联系人详细信息
Mock.mock(/\/api\/contact\/getContactInfo/, 'post', function(options) {
  // 模拟数据匹配逻辑
  const contactStatus=null
  const contacts = [
    {
        contactId: 'U20001',
        contactType: 'USER',
        nickName: '张三',
        avatar: 'https://example.com/avatar/user1.jpg',
        contactStatus:1,
    },
    {
        contactId: 'G3001',
        contactType: 'GROUP',
        groupName: '技术交流群',
        contactStatus:1,
    }
];
  return {
    contactStatus:1,
    code: 200,
    data: contacts['U20001'],
    msg: 'success'
}
});
//加载我的群聊
Mock.mock(/\/api\/group\/loadMyGroup/, 'post', function(options) {
  const data = 
   [
    {
        contactId: 'G3001',
        contactType: 'GROUP',
        groupName: '技术交流群',
        contactStatus:1,
    } 
  ]
  return {
    contactStatus:1,
    code: 200,
    data: data, 
    msg:'success'
  }
})
//加载群成员
Mock.mock(/\/api\/userInfo\/getUserInfo/, 'post', function(options) {
  // 模拟数据匹配逻辑
  const contacts = [
    {
        contactId: 'U20001',
        contactType: 'USER',
        nickName: '张三', 
        contactStatus:1,
    } 
  ] 
  return {
    code: 200,
    data: contacts[0],
    msg:'success' 
  }
})
Mock.mock(/\/api\/contact\/getContactUserInfo/, 'post', function(options) {
  // 模拟数据匹配逻辑
  const contacts = [
    {
        contactId: 'U20001',
        contactType: 'USER',
        nickName: '张三', 
    } ] 
  return {
    code: 200,
    data: contacts[0],
    msg:'success' 
  }
})

Mock.mock( '/api/contact/delContact', 'post', {
  code: 200,
  data: {}
})
Mock.mock('/api/contact/addContact2BlackList', 'post', {
  code: 200,
  data: {}
})
Mock.mock('/api/group/getGroupInfo', 'post', function(options) {
  // 模拟数据匹配逻辑
  const contacts = [
    {
        contactId: 'G3001',
        contactType: 'GROUP',
        groupName: '技术交流群',
        contactStatus:1,
    } ]
  return {
    code: 200,
    data: contacts[0],
    msg:'success'
  }
})


Mock.mock('/api/group/loadApply', 'post', function() {
  return {
    code: 200,
    data: {
      pageTotal: 2,
      pageNo: 1,
      list: [
        {
          contactId: "U1001",
          contactType: 0,
          applyUserId: "U1001",
          contactName: "张三",
          applyInfo: "你好，我是张三，认识一下",
          status: 1,
          statusName: "",
          applyId: "A1001"
        },
        {
          contactId: "U1002",
          contactType: 0,
          applyUserId: "U1002",
          contactName: "李四",
          applyInfo: "技术交流请求添加好友",
          status: 0,
          statusName: "已同意",
          applyId: "A1002"
        },
        {
          contactId: "G2001",
          contactType: 1,
          applyUserId: "G2001",
          contactName: "前端技术交流群",
          applyInfo: "申请加入群聊",
          status: 1,
          statusName: "",
          applyId: "A1003"
        },
        {
          contactId: "G2002",
          contactType: 1,
          applyUserId: "G2002",
          contactName: "产品经理联盟",
          applyInfo: "请求加入群组学习",
          status: 0,
          statusName: "已拒绝",
          applyId: "A1004"
        },
        {
          contactId: "U1003",
          contactType: 0,
          applyUserId: "U1003",
          contactName: "王五",
          applyInfo: "老同学还记得我吗",
          status: 0,
          statusName: "已拉黑",
          applyId: "A1005"
        }
      ]
    }
  };
});

// 处理申请
// Mock.mock('/api/group/dealWithApply', 'post', function(options) {
//   // 模拟数据匹配逻辑
//   const contacts = [
//     {
//         contactId: 'U20001',
//         contactType: 'USER',
//         nickName: '张三', 
//     }  
//   ] 
//   return {
//     code: 200,
//     data: contacts[0],
//     msg:'success' 
//   }
// })
Mock.mock('/api/group/dealWithApply', 'post', function(options) {
  // 解析表单格式的请求体
  const params = {};
  const bodyParts = options.body.split('&');
  bodyParts.forEach(part => {
    const [key, value] = part.split('=');
    params[key] = decodeURIComponent(value);
  });
  
  const applyId = params.applyId;
  const contactType = parseInt(params.contactType);
  const status = parseInt(params.status);
  
  // 操作结果映射
  const statusMap = {
    1: "已同意",
    2: "已拒绝",
    3: "已拉黑"
  };
  
  // 联系人类型映射
  const typeMap = {
    0: "用户",
    1: "群聊"
  };
  
  // 模拟操作结果
  return {
    code: 200,
    data: {
      applyId,
      contactType,
      status,
      operationResult: `${typeMap[contactType]}申请${statusMap[status]}`,
      timestamp: new Date().getTime()
    },
    msg: `${typeMap[contactType]}申请处理成功`
  };
});


// 添加好友申请（增强版）
// Mock.mock('/api/ucenter/applyAdd', 'post', function(options) {
//   const requestBody = JSON.parse(options.body);
  
//   // 模拟申请结果（成功/失败）
//   const mockResults = [
//     { 
//       code: 200,
//       status: "success",
//       info: "申请已发送",
//       applyId: "APL_" + Date.now()
//     },
//     { 
//       code: 400,
//       status: "error",
//       info: "重复申请"
//     }
//   ];
  
//   // 随机返回成功/失败
//   return mockResults[Math.floor(Math.random() * mockResults.length)];
// });
 
